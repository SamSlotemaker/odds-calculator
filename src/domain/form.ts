import { calculate, type Calculation } from './calculate'
import { parseOdds, parseStake, type Parsed } from './parse'

export type SideCount = 2 | 3

/** What the user typed. Everything else on the screen follows from this. */
export interface FormState {
  sideCount: SideCount
  /** Always three entries, so side C survives a switch to 2-way and back. */
  odds: readonly string[]
  /** The side whose stake the user typed; the others are calculated. */
  fixedSide: number
  stake: string
  /** The side with the bonus bet, or null for a bet without one. */
  bonusSide: number | null
}

export type FormAction =
  | { type: 'setSideCount'; sideCount: SideCount }
  | { type: 'setOdds'; side: number; text: string }
  | { type: 'setStake'; side: number; text: string }
  | { type: 'setBonusSide'; side: number }

export const initialForm: FormState = {
  sideCount: 2,
  odds: ['', '', ''],
  fixedSide: 0,
  stake: '',
  bonusSide: null,
}

export const initialBonusForm: FormState = { ...initialForm, bonusSide: 0 }

export interface FormView {
  odds: Parsed[]
  stake: Parsed
  /** Text for each stake field: the typed one as typed, the others to the cent. */
  stakeTexts: string[]
  /** Null until every field is filled in correctly. */
  result: Calculation | null
}

export function viewForm(form: FormState): FormView {
  const odds = form.odds.slice(0, form.sideCount).map(parseOdds)
  const stake = parseStake(form.stake)
  const values = odds.flatMap((o) => (o.kind === 'ok' ? [o.value] : []))
  const result =
    stake.kind === 'ok' && values.length === form.sideCount
      ? calculate(values, form.fixedSide, stake.value, form.bonusSide)
      : null
  const stakeTexts = odds.map((_, side) =>
    side === form.fixedSide ? form.stake : (result?.stakes[side]?.toFixed(2) ?? ''),
  )
  return { odds, stake, stakeTexts, result }
}

/** A typed bonus amount belongs to the bonus bet, so it moves along to the new side. */
function moveBonus(form: FormState, side: number): FormState {
  return {
    ...form,
    bonusSide: side,
    fixedSide: form.fixedSide === form.bonusSide ? side : form.fixedSide,
  }
}

export function formReducer(form: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'setOdds':
      return {
        ...form,
        odds: form.odds.map((text, side) => (side === action.side ? action.text : text)),
      }
    case 'setStake':
      return { ...form, fixedSide: action.side, stake: action.text }
    case 'setBonusSide':
      return moveBonus(form, action.side)
    case 'setSideCount': {
      const bonusDisappears = form.bonusSide !== null && form.bonusSide >= action.sideCount
      const kept = bonusDisappears ? moveBonus(form, 0) : form
      const next = { ...kept, sideCount: action.sideCount }
      if (kept.fixedSide < action.sideCount) return next
      // The side with the typed stake disappears, so side A takes over.
      return { ...next, fixedSide: 0, stake: viewForm(form).stakeTexts[0] || form.stake }
    }
  }
}
