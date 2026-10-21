import { describe, expect, it, vi } from 'vitest'
import {
  cacheResolver, defineBank, defineBanks, detectBrand, formatCardNumber, formatCpf, formatCvc, formatExpiry,
  getBrandInfo, getInstallments, loadBins, validateCpf, validateCvc, validateExpiry, validateNumber,
  type BankConfig, type Brand,
} from '../src/core'

// Public test numbers from gateway docs (Stripe, Adyen, Cielo).
const TEST_CARDS: [string, Brand][] = [
  ['4111111111111111', 'visa'],
  ['4012888888881881', 'visa'],
  ['5555555555554444', 'mastercard'],
  ['2223003122003222', 'mastercard'],
  ['2720990000000007', 'mastercard'],
  ['378282246310005', 'amex'],
  ['371449635398431', 'amex'],
  ['30569309025904', 'diners'],
  ['36227206271667', 'diners'],
  ['3530111333300000', 'jcb'],
  ['6011111111111117', 'discover'],
  ['6362970000457013', 'elo'],
  ['5066991111111118', 'elo'],
  ['6062825624254001', 'hipercard'],
  ['6370950000000005', 'hiper'],
  ['6042012045809847', 'cabal'],
]

describe('detectBrand', () => {
  it.each(TEST_CARDS)('%s → %s', (n, brand) => expect(detectBrand(n)).toBe(brand))

  it('Elo, Hipercard and Hiper win over Visa/Master/Discover overlaps', () => {
    expect(detectBrand('4011780000000000')).toBe('elo')
    expect(detectBrand('6550000000000000')).toBe('elo')
    expect(detectBrand('6504050000000000')).toBe('elo')
    expect(detectBrand('6500340000000000')).toBe('discover') // 650034 is outside Elo
  })

  it('Mastercard 2-series edges', () => {
    expect(detectBrand('2220999999999999')).toBeUndefined()
    expect(detectBrand('2221000000000000')).toBe('mastercard')
    expect(detectBrand('2721000000000000')).toBeUndefined()
  })

  it('handles partial and formatted input', () => {
    expect(detectBrand('')).toBeUndefined()
    expect(detectBrand('4')).toBe('visa')
    expect(detectBrand('3782 822463 10005')).toBe('amex')
  })
})

describe('validateNumber', () => {
  it.each(TEST_CARDS)('%s is valid', (n) => expect(validateNumber(n)).toBe(true))
  it('rejects bad Luhn and wrong length', () => {
    expect(validateNumber('4111111111111112')).toBe(false)
    expect(validateNumber('411111111111111')).toBe(false)
    expect(validateNumber('')).toBe(false)
  })
})

describe('getBrandInfo', () => {
  it('Amex uses CID with 4 digits and 4-6-5 groups', () => {
    expect(getBrandInfo('amex')).toMatchObject({ cvcLabel: 'CID', cvcLength: 4, gaps: [4, 10], lengths: [15] })
  })
})

describe('format', () => {
  it('card number', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005')
    expect(formatCardNumber('41111111111111119999')).toBe('4111 1111 1111 1111 999')
    expect(formatCardNumber('41a1')).toBe('411')
  })
  it('expiry', () => {
    expect(formatExpiry('1')).toBe('1')
    expect(formatExpiry('12')).toBe('12')
    expect(formatExpiry('1229')).toBe('12/29')
    expect(formatExpiry('4')).toBe('04')
    expect(formatExpiry('12/2999')).toBe('12/29')
  })
  it('cvc follows the brand', () => {
    expect(formatCvc('12345', 'visa')).toBe('123')
    expect(formatCvc('12345', 'amex')).toBe('1234')
  })
  it('cpf', () => expect(formatCpf('52998224725')).toBe('529.982.247-25'))
})

describe('validate', () => {
  const now = new Date(2026, 9, 20)
  it('expiry', () => {
    expect(validateExpiry('10/26', now)).toBe(true) // valid through the end of the month
    expect(validateExpiry('09/26', now)).toBe(false)
    expect(validateExpiry('13/30', now)).toBe(false)
    expect(validateExpiry('00/30', now)).toBe(false)
    expect(validateExpiry('12/2030', now)).toBe(true)
  })
  it('cvc', () => {
    expect(validateCvc('123', 'visa')).toBe(true)
    expect(validateCvc('1234', 'visa')).toBe(false)
    expect(validateCvc('1234', 'amex')).toBe(true)
    expect(validateCvc('1234')).toBe(true)
    expect(validateCvc('12a')).toBe(false)
  })
  it('cpf', () => {
    expect(validateCpf('529.982.247-25')).toBe(true)
    expect(validateCpf('111.111.111-11')).toBe(false)
    expect(validateCpf('529.982.247-24')).toBe(false)
  })
})

describe('bins', () => {
  const colors = { primary: '#000', cardFrom: '#000', cardTo: '#111', ink: '#fff' }
  const a = defineBank({ slug: 'a', name: 'A', colors })
  const b = defineBank({ slug: 'b', name: 'B', colors })

  it('longest prefix wins', () => {
    const index = defineBanks([a.withBins(['5162']), b.withBins(['516292', '51629299'])])
    expect(index.find('5162 1000')?.slug).toBe('a')
    expect(index.find('5162 9210')?.slug).toBe('b')
    expect(index.find('5162 9299')?.slug).toBe('b')
    expect(index.find('516')).toBeUndefined()
  })

  it('withBins does not mutate', () => {
    a.withBins(['1234'])
    expect(a.bins).toBeUndefined()
  })

  it('rejects bad prefixes', () => expect(() => defineBanks([a.withBins(['12'])])).toThrow())

  it('loadBins attaches by slug', () => {
    const [la, lb] = loadBins({ '516292': 'a', '550209': 'b', '999999': 'zzz' }, [a, b])
    expect(la?.bins).toEqual(['516292'])
    expect(lb?.bins).toEqual(['550209'])
  })

  it('cacheResolver waits for 6 digits and caches per BIN', async () => {
    const bank: BankConfig = { slug: 'x', name: 'X', colors }
    const resolve = vi.fn(async () => bank)
    const lookup = cacheResolver(resolve)
    expect(lookup('51629')).toBeUndefined()
    expect(await lookup('516292')).toBe(bank)
    await lookup('5162 9211 1111')
    expect(resolve).toHaveBeenCalledTimes(1)
    expect(resolve).toHaveBeenCalledWith('516292')
  })

  it('cacheResolver retries after an error', async () => {
    const resolve = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(null)
    const lookup = cacheResolver(resolve)
    expect(await lookup('516292')).toBeNull()
    await lookup('516292')
    expect(resolve).toHaveBeenCalledTimes(2)
  })
})

describe('installments', () => {
  it('interest-free rounds up to the cent', () => {
    const list = getInstallments(100, { max: 12, minValue: 10 })
    expect(list).toHaveLength(10)
    expect(list[2]).toMatchObject({ count: 3, value: 33.34, interestFree: true })
    expect(list[2]?.label).toMatch(/^3x de R\$\s33,34 sem juros$/)
  })
  it('with interest uses the Price table after freeUpTo', () => {
    const list = getInstallments(1000, { max: 12, rate: 0.0199, freeUpTo: 3 })
    expect(list[2]?.interestFree).toBe(true)
    expect(list[11]?.interestFree).toBe(false)
    expect(list[11]?.value).toBeCloseTo(94.56, 1)
  })
})
