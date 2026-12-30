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

const withMinusSign = (text: string) => text.replace('-', '−')

export const formatEuro = (amount: number) => euro.format(amount)
export const formatSignedEuro = (amount: number) => withMinusSign(signedEuro.format(amount))
export const formatSignedPercent = (ratio: number) => withMinusSign(signedPercent.format(ratio))
