import { describe, expect, it } from 'vitest'
import { enlarge, findNumbers, type GreyImage } from './findNumbers'
import { formReducer, initialBonusForm, viewForm } from './form'
import { findBets, rankBets, readNumber, type ReadOdds } from './screenshot'

const at = (text: string | null, left: number, top: number): ReadOdds => ({
  text,
  box: { left, top, right: left + 24, bottom: top + 10 },
})

/** The odds from Sam's example with four handicap bets, one per row. */
const fourRows = [
  ['5.75', '1.09'],
  ['2.60', '1.44'],
  ['1.54', '2.32'],
  ['1.17', '4.40'],
].flatMap(([a, b], row) => [at(a!, 425, 17 + 43 * row), at(b!, 870, 17 + 43 * row)])

describe('findBets', () => {
  it('makes a bet of every row, from left to right', () => {
    const { bets, skipped } = findBets([...fourRows].reverse())
    expect(bets.map((bet) => bet.odds)).toEqual([
      ['5.75', '1.09'],
      ['2.60', '1.44'],
      ['1.54', '2.32'],
      ['1.17', '4.40'],
    ])
    expect(skipped).toBe(0)
  })

  it('accepts odds that are not exactly at the same height', () => {
    const { bets } = findBets([at('2.50', 0, 12), at('3.40', 100, 10), at('3.10', 200, 11)])
    expect(bets.map((bet) => bet.odds)).toEqual([['2.50', '3.40', '3.10']])
  })

  it('skips rows with unreadable odds, a single one or more than three', () => {
    const { bets, skipped } = findBets([
      at('2.10', 0, 0),
      at(null, 100, 0),
      at(null, 0, 150),
      at('2.10', 0, 50),
      ...[0, 1, 2, 3].map((i) => at('2.10', 100 * i, 100)),
    ])
    expect(bets).toEqual([])
    expect(skipped).toBe(3)
  })

  it('does not take a 3-way row with missing odds for a 2-way bet', () => {
    const full = [at('2.50', 0, 0), at('3.40', 100, 0), at('3.10', 200, 0)]
    const { bets, skipped } = findBets([...full, at('1.50', 0, 50), at('6.10', 200, 50)])
    expect(bets).toHaveLength(1)
    expect(skipped).toBe(1)
  })
})

describe('rankBets', () => {
  it('puts the bonus on the highest odds and the best bet first', () => {
    const ranked = rankBets(findBets(fourRows).bets)
    expect(ranked.map((bet) => [...bet.odds, (100 * bet.profitRatio).toFixed(2)])).toEqual([
      ['4.40', '1.17', '49.40'],
      ['2.60', '1.44', '48.89'],
      ['2.32', '1.54', '46.29'],
      ['5.75', '1.09', '39.22'],
    ])
  })

  it('keeps the other odds of a 3-way bet from left to right', () => {
    const { bets } = findBets([at('1.80', 0, 0), at('3.40', 100, 0), at('5.00', 200, 0)])
    expect(rankBets(bets)[0]!.odds).toEqual(['5.00', '1.80', '3.40'])
  })
})

describe('readNumber', () => {
  const box = at('', 0, 0).box
  const reader = (...texts: string[]) => async () => texts.shift() ?? ''

  it('accepts a point, a comma and a missed separator once two readings agree', async () => {
    const shape = { box, separator: true, digits: 3 }
    expect((await readNumber(shape, reader('1,59', '1.59')))?.text).toBe('1.59')
    expect((await readNumber(shape, reader('221', '2,2', '2,21')))?.text).toBe('2.21')
  })

  it('reports odds as unreadable when the readings differ', async () => {
    const shape = { box, separator: true, digits: 3 }
    expect(await readNumber(shape, reader('3.36', '3.96', '3.86'))).toEqual({ text: null, box })
  })

  it('ignores words, handicaps and numbers that cannot be odds', async () => {
    const unclear = { box, separator: false, digits: null }
    expect(await readNumber(unclear, reader('', ''))).toBeNull()
    expect(await readNumber(unclear, reader('2,5', '2,5'))).toBeNull()
    expect(await readNumber(unclear, reader('2045', '2045', '2045'))).toBeNull()
    expect(
      await readNumber({ box, separator: true, digits: 3 }, reader('0.25', '0.25')),
    ).toBeNull()
  })
})

describe('findNumbers', () => {
  /** Draws blocks as characters: D is a digit, and a point and a colon are dots. */
  function draw(words: { text: string; left: number }[], page: number, text: number): GreyImage {
    const width = 200
    const height = 40
    const pixels = new Uint8Array(width * height).fill(page)
    const fill = (left: number, top: number, w: number, h: number) => {
      for (let y = top; y < top + h; y++) pixels.fill(text, y * width + left, y * width + left + w)
    }
    for (const word of words) {
      let x = word.left
      for (const character of word.text) {
        if (character === 'D') fill(x, 14, 6, 10)
        else fill(x, 22, 2, 2)
        if (character === ':') fill(x, 16, 2, 2)
        x += character === 'D' ? 8 : 4
      }
    }
    return { pixels, width, height }
  }

  it.each([
    ['light on dark', 40, 250],
    ['dark on light', 240, 20],
  ])('finds numbers with two decimals, %s', (_, page, text) => {
    const image = draw([{ text: 'D.DD', left: 20 }, { text: 'DD.DD', left: 120 }], page, text)
    expect(findNumbers(image)).toEqual([
      { box: { left: 20, top: 14, right: 46, bottom: 24 }, separator: true, digits: 3 },
      { box: { left: 120, top: 14, right: 154, bottom: 24 }, separator: true, digits: 4 },
    ])
  })

  it('leaves out times', () => {
    expect(findNumbers(draw([{ text: 'DD:DD', left: 20 }], 240, 20))).toEqual([])
  })

  it('leaves out handicaps with one decimal and whole numbers', () => {
    const image = draw([{ text: 'D.D', left: 20 }, { text: 'DDD', left: 120 }], 240, 20)
    expect(findNumbers(image)).toEqual([])
  })
})

describe('enlarge', () => {
  it('scales both sides and keeps the shape', () => {
    const image = { pixels: Uint8Array.of(255, 0, 255, 255, 0, 255), width: 3, height: 2 }
    const large = enlarge(image, 3)
    expect([large.width, large.height]).toEqual([9, 6])
    expect(large.pixels[2 * 9 + 4]).toBe(0)
    expect(large.pixels[2 * 9]).toBe(255)
  })
})

describe('setAllOdds', () => {
  it('fills in the odds, sets the type of bet and keeps the bonus', () => {
    const start = formReducer(initialBonusForm, { type: 'setStake', side: 0, text: '20' })
    const three = formReducer(start, { type: 'setAllOdds', odds: ['5.00', '3.40', '1.80'] })
    expect(three).toMatchObject({ sideCount: 3, stake: '20' })
    expect(viewForm(three).stakeTexts).toEqual(['20', '23.53', '44.44'])
    const two = formReducer(three, { type: 'setAllOdds', odds: ['4.00', '1.30'] })
    expect(two).toMatchObject({ sideCount: 2, odds: ['4.00', '1.30', ''] })
    expect(viewForm(two).stakeTexts).toEqual(['20', '46.15'])
  })
})
