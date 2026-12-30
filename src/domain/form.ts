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
  /** Whether the stake on side A is a bonus bet. */
  hasBonus: boolean
}

export type FormAction =
  | { type: 'setSideCount'; sideCount: SideCount }
  | { type: 'setOdds'; side: number; text: string }
  /** Fills in a whole bet at once, which also decides whether it is 2-way or 3-way. */
  | { type: 'setAllOdds'; odds: readonly string[] }
  | { type: 'setStake'; side: number; text: string }

export const initialForm: FormState = {
  sideCount: 2,
  odds: ['', '', ''],
  fixedSide: 0,
  stake: '',
  hasBonus: false,
}

export const initialBonusForm: FormState = { ...initialForm, hasBonus: true }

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
      ? calculate(values, form.fixedSide, stake.value, form.hasBonus ? 0 : null)
      : null
  const stakeTexts = odds.map((_, side) =>
    side === form.fixedSide ? form.stake : (result?.stakes[side]?.toFixed(2) ?? ''),
  )
  return { odds, stake, stakeTexts, result }
}

export function formReducer(form: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'setOdds':
      return {
        ...form,
        odds: form.odds.map((text, side) => (side === action.side ? action.text : text)),
      }
    case 'setAllOdds': {
      const sideCount = action.odds.length === 3 ? 3 : 2
      const next = formReducer(form, { type: 'setSideCount', sideCount })
      return { ...next, odds: [0, 1, 2].map((side) => action.odds[side] ?? '') }
    }
    case 'setStake':
      return { ...form, fixedSide: action.side, stake: action.text }
    case 'setSideCount': {
      const next = { ...form, sideCount: action.sideCount }
      if (form.fixedSide < action.sideCount) return next
      // The side with the typed stake disappears, so side A takes over.
      return { ...next, fixedSide: 0, stake: viewForm(form).stakeTexts[0] || form.stake }
    }
  }
}
