import type { Outcome } from '../domain/calculate'
import { viewForm, type FormAction, type FormState, type SideCount } from '../domain/form'
import type { Parsed } from '../domain/parse'
import { formatEuro, formatSignedEuro, formatSignedPercent } from './format'
import { Segmented } from './Segmented'

const SIDE_NAMES = ['A', 'B', 'C']
const SIDE_COUNTS: SideCount[] = [2, 3]

const HEADLINES: Record<Outcome, string> = {
  profit: 'Guaranteed profit',
  loss: 'Guaranteed loss',
  'break-even': 'Break-even',
}

interface CalculatorProps {
  title: string
  intro: string
  form: FormState
  dispatch: (action: FormAction) => void
}

/** The screen for both calculators. It shows the bonus parts when the form has a bonus side. */
export function Calculator({ title, intro, form, dispatch }: CalculatorProps) {
  const view = viewForm(form)
  const { result } = view
  const hasBonus = form.bonusSide !== null

  return (
    <main>
      <h1>{title}</h1>
      <p className="intro">{intro}</p>

      <Segmented
        legend="Bet type"
        name="side-count"
        options={SIDE_COUNTS.map((count) => ({ value: count, label: `${count}-way` }))}
        value={form.sideCount}
        onChange={(sideCount) => dispatch({ type: 'setSideCount', sideCount })}
      />
      {form.bonusSide !== null && (
        <Segmented
          legend="Side with the bonus bet"
          name="bonus-side"
          options={view.odds.map((_, side) => ({
            value: side,
            label: `Bonus on ${SIDE_NAMES[side]}`,
          }))}
          value={form.bonusSide}
          onChange={(side) => dispatch({ type: 'setBonusSide', side })}
        />
      )}

      <div className="sides">
        {view.odds.map((odds, side) => {
          const fixed = side === form.fixedSide
          const bonus = side === form.bonusSide
          return (
            <section
              key={side}
              className={bonus ? 'side bonus' : 'side'}
              aria-label={`Side ${SIDE_NAMES[side]}`}
            >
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
                label={bonus ? 'Bonus (€)' : 'Stake (€)'}
                hint={fixed ? (bonus ? 'your bonus' : 'your stake') : 'calculated'}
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
              <span className="percent">
                {formatSignedPercent(result.profitRatio)}
                {hasBonus && ' of the bonus'}
              </span>
            </p>
          </section>
        )}
      </div>

      <section className="totals" aria-label="Totals">
        {result ? (
          <dl>
            <div>
              <dt>{hasBonus ? 'Your own money, without the bonus' : 'Total stake'}</dt>
              <dd>{formatEuro(result.ownStake)}</dd>
            </div>
            <div>
              <dt>Return, whichever side wins</dt>
              <dd>{formatEuro(result.payout)}</dd>
            </div>
          </dl>
        ) : (
          <p>
            {hasBonus
              ? 'Fill in the odds for every side and the bonus amount to see the result.'
              : 'Fill in the odds for every side and one stake to see the result.'}
          </p>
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
