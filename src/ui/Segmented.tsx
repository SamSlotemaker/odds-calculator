import type { CSSProperties } from 'react'

interface SegmentedProps<T extends number> {
  /** Read out by screen readers; not visible. */
  legend: string
  name: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** A row of options with a coloured block that slides under the selected one. */
export function Segmented<T extends number>(props: SegmentedProps<T>) {
  const { legend, name, options, value, onChange } = props
  const style = {
    '--count': options.length,
    '--index': options.findIndex((option) => option.value === value),
  } as CSSProperties

  return (
    <fieldset className="segmented" style={style}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
