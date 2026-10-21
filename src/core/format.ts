import { detectBrand, getBrandInfo, onlyDigits, UNKNOWN_BRAND_INFO, type Brand } from './brands'

const infoFor = (brand: Brand | undefined) => (brand ? getBrandInfo(brand) : UNKNOWN_BRAND_INFO)

/** Groups digits by the brand's gaps and cuts at its longest length. */
export function formatCardNumber(value: string, brand: Brand | undefined = detectBrand(value)): string {
  const { lengths, gaps } = infoFor(brand)
  const digits = onlyDigits(value).slice(0, Math.max(...lengths))
  let out = ''
  for (let i = 0; i < digits.length; i++) out += (gaps.includes(i) ? ' ' : '') + digits[i]
  return out
}

/** "1" → "1", "13" → "01/3"... keeps MM/AA. A first digit above 1 is padded ("4" → "04/"). */
export function formatExpiry(value: string): string {
  let digits = onlyDigits(value).slice(0, 4)
  if (/^[2-9]/.test(digits)) digits = `0${digits}`.slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function formatCvc(value: string, brand?: Brand): string {
  return onlyDigits(value).slice(0, infoFor(brand).cvcLength)
}

export function formatCpf(value: string): string {
  return onlyDigits(value)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}
