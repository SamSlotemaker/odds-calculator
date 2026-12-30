import { calculate } from './calculate'
import type { NumberShape } from './findNumbers'
import { parseOdds } from './parse'

/** Position in the screenshot, in pixels. */
export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

export interface ReadOdds {
  /** Always with a point, such as 2.10. Null if there are odds here that could not be read. */
  text: string | null
  box: Box
}

export interface Bet {
  /** From left to right, as in the screenshot. */
  odds: string[]
  box: Box
}

export interface RankedBet extends Bet {
  /** The highest odds first, for the bonus bet on side A. The others from left to right. */
  odds: string[]
  /** Profit as a fraction of the bonus. */
  profitRatio: number
}

const middleX = (box: Box) => (box.left + box.right) / 2
const middleY = (box: Box) => (box.top + box.bottom) / 2
const height = (box: Box) => box.bottom - box.top

/** The heights, in pixels, at which text recognition gets to see a number. */
const READING_HEIGHTS = [28, 36, 46]

/**
 * Reads the digits in a shape at different sizes until two readings agree. If they contradict each
 * other the odds count as unreadable, because one wrong digit could make the wrong bet look best. Returns null if the shape turns out not to be odds.
 */
export async function readNumber(
  { box, separator, digits }: NumberShape,
  read: (height: number) => Promise<string>,
): Promise<ReadOdds | null> {
  let seen: string | undefined
  let sawSeparator = separator
  for (const size of READING_HEIGHTS) {
    const text = (await read(size)).trim()
    if (digits === null) {
      if (/^\d{1,3}[.,]\d{2}$/.test(text)) sawSeparator = true
      // Most shapes that are not clear are just words. Those need only one look.
      else if (!/^\d{3,5}$/.test(text)) {
        if (seen === undefined) return null
        continue
      }
    }
    const plain = text.replace(/\D/g, '')
    if (plain.length < 3 || (digits !== null && plain.length !== digits)) continue
    const number = `${plain.slice(0, -2)}.${plain.slice(-2)}`
    if (seen !== undefined && number !== seen) break
    if (seen === number && sawSeparator) {
      // Something like 0.25 is a number, but not odds.
      return parseOdds(number).kind === 'ok' ? { text: number, box } : null
    }
    seen = number
  }
  return sawSeparator ? { text: null, box } : null
}

function groupRows(odds: ReadOdds[]): ReadOdds[][] {
  const rows: ReadOdds[][] = []
  for (const item of [...odds].sort((a, b) => middleY(a.box) - middleY(b.box))) {
    const row = rows.at(-1)
    const last = row?.at(-1)
    const sameRow =
      last && middleY(item.box) - middleY(last.box) < 0.6 * Math.min(height(item.box), height(last.box))
    if (row && sameRow) row.push(item)
    else rows.push([item])
  }
  return rows.map((row) => row.sort((a, b) => a.box.left - b.box.left))
}

/**
 * Turns every row with two or three odds into a bet. Other rows are counted as skipped, and so is a
 * row with odds that could not be read or that misses odds where the rows around it have them.
 */
export function findBets(odds: ReadOdds[]): { bets: Bet[]; skipped: number } {
  // Something unreadable on its own is more likely to be other text than a bet.
  const rows = groupRows(odds).filter((row) => row.length > 1 || row[0]!.text !== null)
  const threeWay = rows.filter((row) => row.length === 3)
  const missesOne = (row: ReadOdds[]) =>
    row.length === 2 &&
    threeWay.some((full) =>
      row.every((a) =>
        full.some((b) => Math.abs(middleX(a.box) - middleX(b.box)) < height(a.box)),
      ),
    )
  const bets = rows.flatMap((row) => {
    const texts = row.flatMap((item) => item.text ?? [])
    const complete = texts.length === row.length && (row.length === 2 || row.length === 3)
    if (!complete || missesOne(row)) return []
    const box: Box = {
      left: row[0]!.box.left,
      right: row.at(-1)!.box.right,
      top: Math.min(...row.map((item) => item.box.top)),
      bottom: Math.max(...row.map((item) => item.box.bottom)),
    }
    return [{ odds: texts, box }]
  })
  return { bets, skipped: rows.length - bets.length }
}

/** Puts the bonus on the highest odds of every bet, and the bet with the most profit first. */
export function rankBets(bets: Bet[]): RankedBet[] {
  return bets
    .map(({ odds, box }) => {
      const values = odds.map(Number)
      const highest = values.indexOf(Math.max(...values))
      const ordered = [odds[highest]!, ...odds.filter((_, side) => side !== highest)]
      // The ratio is the same for every bonus amount, so any amount will do.
      const { profitRatio } = calculate(ordered.map(Number), 0, 1, 0)
      return { odds: ordered, box, profitRatio }
    })
    .sort((a, b) => b.profitRatio - a.profitRatio)
}
