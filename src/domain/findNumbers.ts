import type { Box } from './screenshot'

/** A greyscale image, one byte per pixel. */
export interface GreyImage {
  pixels: Uint8Array
  width: number
  height: number
}

/** A piece of text in the screenshot that has the shape of odds, such as 2.10 or 12,50. */
export interface NumberShape {
  box: Box
  /** Whether a decimal separator with room for two digits behind it was seen. */
  separator: boolean
  /** How many digits there are. Null if that is not clear, for example because they touch. */
  digits: number | null
}
/** How much neighbouring pixels of one background can differ, which allows for a gradual change. */
const SAME_COLOUR = 2
/** An even area counts as background from this size, in pixels. Smaller ones can be part of a character. */
const MIN_BACKGROUND_SIZE = 500
const MIN_BACKGROUND_WIDTH = 30

/** The largest space between the characters of one number, compared to their height. */
const MAX_GAP = 0.4

const width = (box: Box) => box.right - box.left
const height = (box: Box) => box.bottom - box.top

/**
 * Marks everything that is not part of a large, even area. Those areas are the page and the buttons,
 * whatever their colour, so what remains is mostly text.
 */
function markText({ pixels, width }: GreyImage): Uint8Array {
  const marked = new Uint8Array(pixels.length)
  const visited = new Uint8Array(pixels.length)
  for (let start = 0; start < pixels.length; start++) {
    if (visited[start]) continue
    visited[start] = 1
    const area = [start]
    let left = width
    let right = 0
    // The list grows while it is walked through.
    for (let i = 0; i < area.length; i++) {
      const at = area[i]!
      const x = at % width
      left = Math.min(left, x)
      right = Math.max(right, x)
      const visit = (next: number) => {
        if (visited[next] || Math.abs(pixels[next]! - pixels[at]!) > SAME_COLOUR) return
        visited[next] = 1
        area.push(next)
      }
      if (x > 0) visit(at - 1)
      if (x < width - 1) visit(at + 1)
      if (at >= width) visit(at - width)
      if (at < pixels.length - width) visit(at + width)
    }
    if (area.length < MIN_BACKGROUND_SIZE || right - left < MIN_BACKGROUND_WIDTH) {
      for (const at of area) marked[at] = 1
    }
  }
  return marked
}

/** Finds the connected groups of marked pixels. Usually each is one character. */
function connectedParts(marked: Uint8Array, imageWidth: number, imageHeight: number) {
  const parts: { box: Box; size: number }[] = []
  const todo: number[] = []
  const left = marked.slice()
  for (let start = 0; start < left.length; start++) {
    if (!left[start]) continue
    const box: Box = { left: Infinity, top: Infinity, right: 0, bottom: 0 }
    let size = 0
    left[start] = 0
    todo.push(start)
    while (todo.length > 0) {
      const at = todo.pop()!
      const x = at % imageWidth
      const y = (at - x) / imageWidth
      size++
      box.left = Math.min(box.left, x)
      box.top = Math.min(box.top, y)
      box.right = Math.max(box.right, x + 1)
      box.bottom = Math.max(box.bottom, y + 1)
      for (let yy = Math.max(0, y - 1); yy <= Math.min(imageHeight - 1, y + 1); yy++) {
        for (let xx = Math.max(0, x - 1); xx <= Math.min(imageWidth - 1, x + 1); xx++) {
          const next = yy * imageWidth + xx
          if (left[next]) {
            left[next] = 0
            todo.push(next)
          }
        }
      }
    }
    parts.push({ box, size })
  }
  return parts
}

/** Joins characters that stand close together on one line into words. */
function joinWords(characters: Box[]): Box[] {
  const words: Box[] = []
  // Tall characters first, so that a separator joins a word instead of starting one.
  const tall = characters.filter((c) => height(c) >= 6).sort((a, b) => a.left - b.left)
  const small = characters.filter((c) => height(c) < 6)
  const near = (word: Box, c: Box) => {
    const gap = MAX_GAP * height(word)
    return (
      c.left <= word.right + gap &&
      c.right >= word.left - gap &&
      c.top < word.bottom &&
      c.bottom > word.top
    )
  }
  const extend = (word: Box, c: Box) => {
    word.left = Math.min(word.left, c.left)
    word.top = Math.min(word.top, c.top)
    word.right = Math.max(word.right, c.right)
    word.bottom = Math.max(word.bottom, c.bottom)
  }
  // A separator sits between two digits, so first bridge the gap it leaves.
  for (const c of tall) {
    const word = words.find(
      (w) =>
        near(w, c) ||
        (c.top < w.bottom &&
          c.bottom > w.top &&
          c.left > w.right &&
          small.some((s) => near(w, s) && s.left >= w.right - 1 && c.left - s.right <= MAX_GAP * height(w))),
    )
    if (word) extend(word, c)
    else words.push({ ...c })
  }
  return words
}

/** Cuts out a piece of the screenshot as dark text on white, whatever its original colours. */
export function cutOut(image: GreyImage, box: Box): GreyImage {
  const margin = 2
  const left = Math.max(0, box.left - margin)
  const top = Math.max(0, box.top - margin)
  const w = Math.min(image.width, box.right + margin) - left
  const h = Math.min(image.height, box.bottom + margin) - top
  const pixels = new Uint8Array(w * h)
  const edge: number[] = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const value = image.pixels[(top + y) * image.width + left + x]!
      pixels[y * w + x] = value
      if (y === 0 || y === h - 1 || x === 0 || x === w - 1) edge.push(value)
    }
  }
  const background = edge.sort((a, b) => a - b)[edge.length >> 1]!
  const differences = pixels.map((value) => Math.abs(value - background))
  const strongest = differences.reduce((a, b) => Math.max(a, b), 1)
  return {
    pixels: differences.map((d) => 255 - Math.round((d / strongest) * 255)),
    width: w,
    height: h,
  }
}

/** Enlarges an image smoothly, which makes small text easier to recognise (Catmull-Rom). */
export function enlarge(image: GreyImage, scale: number): GreyImage {
  const resizeRows = ({ pixels, width, height }: GreyImage): GreyImage => {
    const newWidth = Math.max(1, Math.round(width * scale))
    const out = new Uint8Array(newWidth * height)
    for (let x = 0; x < newWidth; x++) {
      const from = ((x + 0.5) * width) / newWidth - 0.5
      const first = Math.floor(from) - 1
      const t = from - Math.floor(from)
      const weights = [
        ((2 - t) * t - 1) * t * 0.5,
        ((3 * t - 5) * t * t + 2) * 0.5,
        ((4 - 3 * t) * t + 1) * t * 0.5,
        (t - 1) * t * t * 0.5,
      ]
      for (let y = 0; y < height; y++) {
        let sum = 0
        weights.forEach((weight, i) => {
          const column = Math.min(width - 1, Math.max(0, first + i))
          sum += weight * pixels[y * width + column]!
        })
        out[y * newWidth + x] = Math.min(255, Math.max(0, Math.round(sum)))
      }
    }
    return { pixels: out, width: newWidth, height }
  }
  const turn = ({ pixels, width, height }: GreyImage): GreyImage => ({
    pixels: pixels.map((_, i) => pixels[(i % height) * width + Math.floor(i / height)]!),
    width: height,
    height: width,
  })
  return turn(resizeRows(turn(resizeRows(image))))
}

/** Looks at the characters of a word. Returns null if it can't be odds. */
function describeShape(image: GreyImage, box: Box): NumberShape | null {
  if (height(box) < 6 || width(box) < 1.2 * height(box) || width(box) > 5 * height(box)) return null
  // In small text a separator often seems to touch a digit. Enlarging brings out the gap.
  const scale = height(box) < 30 ? 3 : 1
  const h = height(box) * scale
  const cut = enlarge(cutOut(image, box), scale)
  const isDigit = (b: Box) => height(b) > 0.75 * h && width(b) < 0.95 * h
  const isSeparator = (b: Box) =>
    height(b) < 0.55 * h && width(b) < 0.45 * h && b.top > 0.5 * cut.height
  let separator = false
  let onlyDigits = true
  // Which characters touch depends on how dark a pixel must be to count, so try a few limits.
  for (const limit of [128, 100, 70]) {
    const parts = connectedParts(
      cut.pixels.map((value) => (value < limit ? 1 : 0)),
      cut.width,
      cut.height,
    )
      .filter((part) => part.size >= Math.max(1, 0.004 * h * h))
      .map((part) => part.box)
      .sort((a, b) => a.left - b.left)
    if (!parts.every(isDigit)) onlyDigits = false
    const separators = parts.filter(isSeparator)
    if (separators.length !== 1) continue
    // Two dots above each other are a colon, as in the time 20:45.
    const dot = separators[0]!
    if (parts.some((b) => b.bottom <= dot.top && b.left < dot.right && dot.left < b.right)) {
      return null
    }
    if (parts.length >= 4 && parts.every((b) => isDigit(b) || isSeparator(b))) {
      const after = parts.length - 1 - parts.indexOf(dot)
      return after === 2 ? { box, separator: true, digits: parts.length - 1 } : null
    }
    // One digit behind the separator makes it a handicap, such as +1.5, and not odds.
    const behind = Math.max(...parts.map((b) => b.right)) - dot.right
    if (behind < 0.85 * h || behind > 2.3 * h) return null
    separator = true
  }
  return onlyDigits ? null : { box, separator, digits: null }
}

/** Finds everything in a screenshot that has the shape of odds. Reading the digits comes after. */
export function findNumbers(image: GreyImage): NumberShape[] {
  const characters = connectedParts(markText(image), image.width, image.height)
    // Leaves out the outlines of buttons, which are large and mostly empty, and other large shapes.
    .filter(({ box, size }) => height(box) < 150 && size > 0.12 * width(box) * height(box))
    .map((part) => part.box)
  return joinWords(characters).flatMap((box) => describeShape(image, box) ?? [])
}
