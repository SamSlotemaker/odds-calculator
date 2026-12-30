import { useReducer } from 'react'
import type { Outcome } from '../domain/calculate'
import { formReducer, initialForm, viewForm, type SideCount } from '../domain/form'
import type { Parsed } from '../domain/parse'
import { formatEuro, formatSignedEuro, formatSignedPercent } from './format'

const SIDE_NAMES = ['A', 'B', 'C']
const SIDE_COUNTS: SideCount[] = [2, 3]

const HEADLINES: Record<Outcome, string> = {
  profit: 'Guaranteed profit',
  loss: 'Guaranteed loss',
  'break-even': 'Break-even',
}

export function App() {
  const [form, dispatch] = useReducer(formReducer, initialForm)
  const view = viewForm(form)
  const { result } = view

  return (
    <main>
      <h1>Odds calculator</h1>
      <p className="intro">
        Enter the odds and a stake for one side. The other stakes are calculated so that every side
        returns the same.
      </p>

      <fieldset className="bet-type">
        <legend>Bet type</legend>
        {SIDE_COUNTS.map((count) => (
          <label key={count}>
            <input
              type="radio"
              name="side-count"
              checked={form.sideCount === count}
              onChange={() => dispatch({ type: 'setSideCount', sideCount: count })}
            />
            <span>{count}-way</span>
          </label>
        ))}
      </fieldset>

      <div className="sides">
        {view.odds.map((odds, side) => {
          const fixed = side === form.fixedSide
          return (
            <section key={side} className="side" aria-label={`Side ${SIDE_NAMES[side]}`}>
              <h2>{SIDE_NAMES[side]}</h2>
              <NumberField
                id={`odds-${side}`}
                label="Odds"
                placeholder="2.10"
                value={form.odds[side] ?? ''}
                parsed={odds}
                onChange={(text) => dispatch({ type: 'setOdds', side, text })}
              />
              <NumberField
                id={`stake-${side}`}
                label="Stake (€)"
                hint={fixed ? 'your stake' : 'calculated'}
                calculated={!fixed}
                value={view.stakeTexts[side] ?? ''}
                parsed={fixed ? view.stake : undefined}
                onChange={(text) => dispatch({ type: 'setStake', side, text })}
              />
            </section>
          )
        })}
      </div>

      <div role="status">
        {result && (
          <section className={`outcome ${result.outcome}`} aria-label="Profit or loss">
            <h2>{HEADLINES[result.outcome]}</h2>
            <p>
              <span className="amount">{formatSignedEuro(result.profit)}</span>
              <span className="percent">{formatSignedPercent(result.profitRatio)}</span>
            </p>
          </section>
        )}
      </div>

      <section className="totals" aria-label="Totals">
        {result ? (
          <dl>
            <div>
              <dt>Total stake</dt>
              <dd>{formatEuro(result.totalStake)}</dd>
            </div>
            <div>
              <dt>Return, whichever side wins</dt>
              <dd>{formatEuro(result.payout)}</dd>
            </div>
          </dl>
        ) : (
          <p>Fill in the odds for every side and one stake to see the result.</p>
        )}
      </section>
    </main>
  )
}

interface NumberFieldProps {
  id: string
  label: string
  hint?: string
  placeholder?: string
  value: string
  calculated?: boolean
  parsed?: Parsed
  onChange: (text: string) => void
}

function NumberField(props: NumberFieldProps) {
  const { id, label, hint, placeholder, value, calculated, parsed, onChange } = props
  const error = parsed?.kind === 'error' ? parsed.message : undefined
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {hint && <span className="hint">{hint}</span>}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={12}
        className={calculated ? 'calculated' : undefined}
        placeholder={placeholder}
        value={value}
        aria-invalid={error !== undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onFocus={(event) => event.target.select()}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p className="error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
