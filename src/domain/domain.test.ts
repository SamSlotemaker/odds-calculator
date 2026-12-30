import { describe, expect, it } from 'vitest'
import { calculate } from './calculate'
import { formReducer, initialForm, viewForm, type FormState } from './form'
import { parseOdds, parseStake } from './parse'

const cents = (n: number) => n.toFixed(2)

describe('calculate', () => {
  it('matches the 2-way example from the requirements', () => {
    const r = calculate([2.1, 2.05], 0, 20)
    expect(r.stakes.map(cents)).toEqual(['20.00', '20.49'])
    expect(cents(r.totalStake)).toBe('40.49')
    expect(cents(r.payout)).toBe('42.00')
    expect(cents(r.profit)).toBe('1.51')
    expect(cents(r.profitRatio * 100)).toBe('3.73')
    expect(r.outcome).toBe('profit')
  })

  it('matches the 3-way example from the requirements', () => {
    const r = calculate([2.5, 3.4, 3.1], 0, 20)
    expect(r.stakes.map(cents)).toEqual(['20.00', '14.71', '16.13'])
    expect(cents(r.totalStake)).toBe('50.83')
    expect(cents(r.payout)).toBe('50.00')
    expect(cents(r.profit)).toBe('-0.83')
    expect(cents(r.profitRatio * 100)).toBe('-1.64')
    expect(r.outcome).toBe('loss')
  })

  it.each([0, 1, 2])('returns the same for every side when side %i is fixed', (fixed) => {
    const odds = [2.5, 3.4, 3.1]
    const r = calculate(odds, fixed, 37.5)
    expect(r.stakes[fixed]).toBe(37.5)
    r.stakes.forEach((stake, side) => expect(stake * odds[side]!).toBeCloseTo(r.payout, 9))
  })

  it.each([[[2, 2]], [[3, 3, 3]], [[1.25, 5]]])('recognises break-even odds %j', (odds) => {
    expect(calculate(odds, 0, 0.1).outcome).toBe('break-even')
  })

  it('rejects odds and stakes that make no sense', () => {
    expect(() => calculate([1, 2], 0, 20)).toThrow(RangeError)
    expect(() => calculate([2, 2], 0, 0)).toThrow(RangeError)
    expect(() => calculate([2, 2], 2, 20)).toThrow(RangeError)
  })
})

describe('parsing', () => {
  it.each([['2.10', 2.1], ['2,10', 2.1], [' 3 ', 3], ['2.', 2], ['1.001', 1.001]])(
    'reads odds %j',
    (text, value) => expect(parseOdds(text)).toEqual({ kind: 'ok', value }),
  )

  it.each(['1', '1.00', '1,00', '0.5', '-2', 'abc', '2.1.0', '1,000.50', '1e3', '.'])(
    'rejects odds %j',
    (text) => expect(parseOdds(text).kind).toBe('error'),
  )

  it.each([['20', 20], ['20,50', 20.5], ['0.01', 0.01]])('reads stake %j', (text, value) =>
    expect(parseStake(text)).toEqual({ kind: 'ok', value }),
  )

  it.each(['0', '0,00', '-5', 'ten', '1.000', '1,000'])('rejects stake %j', (text) =>
    expect(parseStake(text).kind).toBe('error'),
  )

  it('treats blank fields as empty, not as errors', () => {
    expect(parseOdds(' ').kind).toBe('empty')
    expect(parseStake('').kind).toBe('empty')
  })
})

describe('form', () => {
  const threeWay: FormState = {
    sideCount: 3,
    odds: ['2.50', '3,40', '3.10'],
    fixedSide: 0,
    stake: '20',
  }

  it('shows the typed stake as typed and the others to the cent', () => {
    expect(viewForm(threeWay).stakeTexts).toEqual(['20', '14.71', '16.13'])
  })

  it('makes the side you type a stake for the fixed one', () => {
    const next = formReducer(threeWay, { type: 'setStake', side: 1, text: '10' })
    expect(viewForm(next).stakeTexts).toEqual(['13.60', '10', '10.97'])
  })

  it('gives no result while a field is empty or wrong', () => {
    expect(viewForm(initialForm).result).toBeNull()
    const next = formReducer(threeWay, { type: 'setOdds', side: 2, text: '1.00' })
    expect(viewForm(next).result).toBeNull()
  })

  it('ignores side C in a 2-way bet and restores it afterwards', () => {
    const two = formReducer(threeWay, { type: 'setSideCount', sideCount: 2 })
    expect(viewForm(two).result?.stakes).toHaveLength(2)
    const three = formReducer(two, { type: 'setSideCount', sideCount: 3 })
    expect(three).toEqual(threeWay)
  })

  it('hands the stake to side A when the fixed side C disappears', () => {
    const fixedC = formReducer(threeWay, { type: 'setStake', side: 2, text: '20' })
    const two = formReducer(fixedC, { type: 'setSideCount', sideCount: 2 })
    expect(two).toMatchObject({ fixedSide: 0, stake: '24.80' })
  })
})
