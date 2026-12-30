export type Outcome = 'profit' | 'loss' | 'break-even'

export interface Calculation {
  /** Stake per side, in the same order as the odds. */
  stakes: number[]
  totalStake: number
  /** Identical for every side. */
  payout: number
  profit: number
  /** Profit as a fraction of the total stake: 0.05 means 5%. */
  profitRatio: number
  outcome: Outcome
}

const BREAK_EVEN_TOLERANCE = 1e-9

/**
 * Works out the stakes that give the same return whichever side wins,
 * starting from the stake on one side. Nothing is rounded here.
 */
export function calculate(
  odds: readonly number[],
  fixedSide: number,
  fixedStake: number,
): Calculation {
  if (odds.length < 2) throw new RangeError('At least two sides are needed')
  if (!odds.every((o) => Number.isFinite(o) && o > 1)) {
    throw new RangeError('Odds must be higher than 1')
  }
  if (!Number.isFinite(fixedStake) || fixedStake <= 0) {
    throw new RangeError('Stake must be higher than 0')
  }
  const fixedOdds = odds[fixedSide]
  if (fixedOdds === undefined) throw new RangeError('Unknown side')

  const payout = fixedStake * fixedOdds
  const stakes = odds.map((o, side) => (side === fixedSide ? fixedStake : payout / o))
  const totalStake = stakes.reduce((sum, stake) => sum + stake, 0)
  const profit = payout - totalStake
  const profitRatio = profit / totalStake

  let outcome: Outcome = 'break-even'
  if (profitRatio > BREAK_EVEN_TOLERANCE) outcome = 'profit'
  if (profitRatio < -BREAK_EVEN_TOLERANCE) outcome = 'loss'

  return { stakes, totalStake, payout, profit, profitRatio, outcome }
}
