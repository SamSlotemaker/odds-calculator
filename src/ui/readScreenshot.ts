import type { Worker } from 'tesseract.js'
import coreUrl from 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js?url'
import workerUrl from 'tesseract.js/dist/worker.min.js?url'
import languageUrl from '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz?url'
import { cutOut, enlarge, findNumbers, type GreyImage } from '../domain/findNumbers'
import { readNumber, type ReadOdds } from '../domain/screenshot'

const PADDING = 14

let recogniser: Promise<Worker> | undefined

/** Loads the text recognition from this site, the first time a screenshot is used. */
function getRecogniser(): Promise<Worker> {
  recogniser ??= loadRecogniser().catch((error: unknown) => {
    recogniser = undefined
    throw error
  })
  return recogniser
}

async function loadRecogniser(): Promise<Worker> {
  const { createWorker, OEM, PSM } = await import('tesseract.js')
  const worker = await new Promise<Worker>((resolve, reject) => {
    createWorker('eng', OEM.LSTM_ONLY, {
      workerPath: workerUrl,
      corePath: coreUrl,
      // It looks for eng.traineddata.gz in this folder, so vite.config.ts keeps that name as it is.
      langPath: new URL('.', new URL(languageUrl, window.location.href)).href.replace(/\/$/, ''),
      // The app stores nothing, so don't keep the language data in the browser either.
      cacheMethod: 'none',
      // Without this, a failed download would never be reported.
      errorHandler: reject,
    }).then(resolve, reject)
  })
  await worker.setParameters({
    tessedit_pageseg_mode: PSM.SINGLE_LINE,
    tessedit_char_whitelist: '0123456789.,',
  })
  return worker
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('No canvas available')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  return { canvas, context }
}

async function toGreyImage(file: Blob): Promise<GreyImage> {
  const bitmap = await createImageBitmap(file)
  const { width, height } = bitmap
  const { context } = createCanvas(width, height)
  context.drawImage(bitmap, 0, 0)
  bitmap.close()
  const { data } = context.getImageData(0, 0, width, height)
  const pixels = new Uint8Array(width * height)
  for (let i = 0; i < pixels.length; i++) {
    pixels[i] = Math.round(0.299 * data[i * 4]! + 0.587 * data[i * 4 + 1]! + 0.114 * data[i * 4 + 2]!)
  }
  return { pixels, width, height }
}

/** Draws an image with a white margin around it. */
function toCanvas({ pixels, width, height }: GreyImage): HTMLCanvasElement {
  const { canvas, context } = createCanvas(width + 2 * PADDING, height + 2 * PADDING)
  const image = context.createImageData(width, height)
  pixels.forEach((value, i) => image.data.set([value, value, value, 255], i * 4))
  context.putImageData(image, PADDING, PADDING)
  return canvas
}

/** Reads all odds in a screenshot. The screenshot does not leave the browser. */
export async function readScreenshot(file: Blob, signal: AbortSignal): Promise<ReadOdds[]> {
  const [worker, image] = await Promise.all([getRecogniser(), toGreyImage(file)])
  signal.throwIfAborted()
  const odds: ReadOdds[] = []
  for (const shape of findNumbers(image)) {
    const cut = cutOut(image, shape.box)
    const found = await readNumber(shape, async (textHeight) => {
      const text = enlarge(cut, textHeight / (shape.box.bottom - shape.box.top))
      const { data } = await worker.recognize(toCanvas(text))
      return data.text
    })
    signal.throwIfAborted()
    if (found) odds.push(found)
  }
  return odds
}
