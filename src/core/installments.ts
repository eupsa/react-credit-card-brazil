export const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

export interface Installment {
  count: number
  /** Value of each installment */
  value: number
  total: number
  interestFree: boolean
  label: string
}

export interface InstallmentOptions {
  /** Maximum number of installments (default 12) */
  max?: number
  /** Monthly interest rate, e.g. 0.0199 for 1,99% a.m. (default 0) */
  rate?: number
  /** Up to how many installments are interest-free (default: all when rate is 0, else 1) */
  freeUpTo?: number
  /** Stops before installments smaller than this (default R$ 5) */
  minValue?: number
}

/** Interest-free installments are rounded up to the cent; with interest uses the Price table. */
export function getInstallments(amount: number, options: InstallmentOptions = {}): Installment[] {
  const { max = 12, rate = 0, minValue = 5 } = options
  const freeUpTo = options.freeUpTo ?? (rate > 0 ? 1 : max)
  const out: Installment[] = []
  for (let count = 1; count <= max; count++) {
    const interestFree = count <= freeUpTo || rate <= 0
    const raw = interestFree ? amount / count : (amount * rate) / (1 - (1 + rate) ** -count)
    const value = Math.ceil(Math.round(raw * 1e6) / 1e4) / 100 // round float noise before ceil
    if (count > 1 && value < minValue) break
    const total = Math.round(value * count * 100) / 100
    const label =
      count === 1 ? `À vista ${formatBRL(value)}`
      : `${count}x de ${formatBRL(value)} ${interestFree ? 'sem juros' : `(total ${formatBRL(total)})`}`
    out.push({ count, value, total, interestFree, label })
  }
  return out
}
