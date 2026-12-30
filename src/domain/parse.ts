export type Parsed =
  | { kind: 'empty' }
  | { kind: 'error'; message: string }
  | { kind: 'ok'; value: number }

/** Accepts a point or a comma as the decimal separator, and nothing else. */
function parseDecimal(text: string): number | null {
  if (!/^-?(\d+([.,]\d*)?|[.,]\d+)$/.test(text)) return null
  return Number(text.replace(',', '.'))
}

export function parseOdds(input: string): Parsed {
  const text = input.trim()
  if (text === '') return { kind: 'empty' }
  const value = parseDecimal(text)
  if (value === null) return { kind: 'error', message: 'Enter a number, such as 2.10' }
  if (value <= 1) return { kind: 'error', message: 'Odds must be higher than 1.00' }
  return { kind: 'ok', value }
}

export function parseStake(input: string): Parsed {
  const text = input.trim()
  if (text === '') return { kind: 'empty' }
  const value = parseDecimal(text)
  if (value === null) return { kind: 'error', message: 'Enter an amount, such as 20.00' }
  if (value <= 0) return { kind: 'error', message: 'Stake must be higher than 0' }
  // Catches 1.000 or 1,000 meant as a thousand, which would otherwise count as 1.
  if (/[.,]\d{3,}$/.test(text)) {
    return { kind: 'error', message: 'Use at most 2 decimals and no thousands separator' }
  }
  return { kind: 'ok', value }
}
