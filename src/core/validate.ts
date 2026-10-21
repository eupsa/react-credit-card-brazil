import { detectBrand, getBrandInfo, onlyDigits, UNKNOWN_BRAND_INFO, type Brand } from './brands'

export function luhn(digits: string): boolean {
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2
    sum += d
  }
  return digits.length > 0 && sum % 10 === 0
}

/** Length allowed for the brand + Luhn. */
export function validateNumber(number: string): boolean {
  const digits = onlyDigits(number)
  const brand = detectBrand(digits)
  const { lengths } = brand ? getBrandInfo(brand) : UNKNOWN_BRAND_INFO
  return lengths.includes(digits.length) && luhn(digits)
}

/** MM/AA (or MM/AAAA), valid month, not past the end of that month. */
export function validateExpiry(expiry: string, now: Date = new Date()): boolean {
  const match = /^(\d{2})\s*\/?\s*(\d{2}|\d{4})$/.exec(expiry.trim())
  if (!match) return false
  const [, mm = '', yy = ''] = match
  const month = Number(mm)
  const year = yy.length === 2 ? 2000 + Number(yy) : Number(yy)
  if (month < 1 || month > 12) return false
  // Day 0 of the next month = last day of this month.
  return new Date(year, month, 0, 23, 59, 59, 999) >= now
}

export function validateCvc(cvc: string, brand?: Brand): boolean {
  if (!/^\d+$/.test(cvc)) return false
  return brand ? cvc.length === getBrandInfo(brand).cvcLength : cvc.length === 3 || cvc.length === 4
}

export function validateCpf(value: string): boolean {
  const d = onlyDigits(value)
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false
  const check = (len: number) => {
    let sum = 0
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i)
    return ((sum * 10) % 11) % 10
  }
  return check(9) === Number(d[9]) && check(10) === Number(d[10])
}
