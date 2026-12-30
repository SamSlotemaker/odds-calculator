const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })
const signedEuro = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  signDisplay: 'exceptZero',
})
const signedPercent = new Intl.NumberFormat('en-IE', {
  style: 'percent',
  minimumFractionDigits: 2,
  signDisplay: 'exceptZero',
})
const percent = new Intl.NumberFormat('en-IE', { style: 'percent', minimumFractionDigits: 2 })

const withMinusSign = (text: string) => text.replace('-', '−')

export const formatEuro = (amount: number) => euro.format(amount)
export const formatSignedEuro = (amount: number) => withMinusSign(signedEuro.format(amount))
/** Without a sign, for places where the colour shows whether it is a profit or a loss. */
export const formatPercentSize = (ratio: number) => percent.format(Math.abs(ratio))
export const formatSignedPercent = (ratio: number) => withMinusSign(signedPercent.format(ratio))
