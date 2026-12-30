export type Outcome = 'profit' | 'loss' | 'break-even'

export interface Calculation {
  /** Stake per side, in the same order as the odds. Includes the bonus stake, if there is one. */
  stakes: number[]
  /** What you pay yourself: every stake except the bonus stake. */
  ownStake: number
  /** Identical for every side. */
  payout: number
  profit: number
  /** Profit as a fraction of the own stake, or of the bonus stake if there is one: 0.05 means 5%. */
  profitRatio: number
  outcome: Outcome
}

const BREAK_EVEN_TOLERANCE = 1e-9

/**
 * Works out the stakes that give the same return whichever side wins,
 * starting from the stake on one side. Nothing is rounded here.
 *
 * The stake on `bonusSide` is a bonus bet: it costs nothing, and only its winnings are paid out.
 */
export function calculate(
  odds: readonly number[],
  fixedSide: number,
  fixedStake: number,
  bonusSide: number | null = null,
): Calculation {
  if (odds.length < 2) throw new RangeError('At least two sides are needed')
  if (!odds.every((o) => Number.isFinite(o) && o > 1)) {
    throw new RangeError('Odds must be higher than 1')
  }
  if (!Number.isFinite(fixedStake) || fixedStake <= 0) {
    throw new RangeError('Stake must be higher than 0')
  }
  if (bonusSide !== null && odds[bonusSide] === undefined) throw new RangeError('Unknown bonus side')

  /** What each side pays out per euro staked. */
  const multipliers = odds.map((o, side) => (side === bonusSide ? o - 1 : o))
  const fixedMultiplier = multipliers[fixedSide]
  if (fixedMultiplier === undefined) throw new RangeError('Unknown side')

  const payout = fixedStake * fixedMultiplier
  const stakes = multipliers.map((m, side) => (side === fixedSide ? fixedStake : payout / m))
  const ownStake = stakes.reduce((sum, stake, side) => (side === bonusSide ? sum : sum + stake), 0)
  const profit = payout - ownStake
  const bonusStake = bonusSide === null ? undefined : stakes[bonusSide]
  const profitRatio = profit / (bonusStake ?? ownStake)

  let outcome: Outcome = 'break-even'
  if (profitRatio > BREAK_EVEN_TOLERANCE) outcome = 'profit'
  if (profitRatio < -BREAK_EVEN_TOLERANCE) outcome = 'loss'

  return { stakes, ownStake, payout, profit, profitRatio, outcome }
}
