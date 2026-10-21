export type Brand =
  | 'visa'
  | 'mastercard'
  | 'elo'
  | 'hipercard'
  | 'hiper'
  | 'amex'
  | 'diners'
  | 'jcb'
  | 'cabal'
  | 'discover'

export interface BrandInfo {
  brand: Brand
  name: string
  /** Accepted card number lengths */
  lengths: number[]
  /** Positions where a space goes, e.g. [4, 8, 12] → 4111 1111 1111 1111 */
  gaps: number[]
  cvcLength: number
  cvcLabel: 'CVV' | 'CVC' | 'CID'
}

/** A prefix ("4") or an inclusive range of same-length prefixes ([650031, 650033]). */
type Pattern = string | [number, number]

interface BrandDef extends BrandInfo {
  patterns: Pattern[]
}

const G16 = [4, 8, 12, 16] // the gap at 16 only shows on 19-digit cards

// Order matters: Elo, Hipercard, Hiper and Cabal overlap Visa/Mastercard/Discover ranges, so they go first.
// Elo/Hiper ranges follow braintree/credit-card-type (MIT); Hipercard and Cabal follow Cielo's docs.
const BRANDS: BrandDef[] = [
  {
    brand: 'elo', name: 'Elo', lengths: [16], gaps: G16, cvcLength: 3, cvcLabel: 'CVV',
    patterns: [
      '401178', '401179', '438935', '457631', '457632', '431274', '451416', '457393', '504175',
      [506699, 506778], [509000, 509999], '627780', '636297', '636368',
      [650031, 650033], [650035, 650051], [650405, 650439], [650485, 650538], [650541, 650598],
      [650700, 650718], [650720, 650727], [650901, 650978], [651652, 651679], [655000, 655019], [655021, 655058],
    ],
  },
  { brand: 'hipercard', name: 'Hipercard', lengths: [16, 19], gaps: G16, cvcLength: 3, cvcLabel: 'CVV', patterns: ['606282', '3841'] },
  {
    brand: 'hiper', name: 'Hiper', lengths: [16], gaps: G16, cvcLength: 3, cvcLabel: 'CVV',
    patterns: ['637095', '63737423', '63743358', '637568', '637599', '637609', '637612'],
  },
  { brand: 'cabal', name: 'Cabal', lengths: [16], gaps: G16, cvcLength: 3, cvcLabel: 'CVV', patterns: [[604201, 604400], '589657'] },
  { brand: 'amex', name: 'American Express', lengths: [15], gaps: [4, 10], cvcLength: 4, cvcLabel: 'CID', patterns: ['34', '37'] },
  {
    brand: 'diners', name: 'Diners Club', lengths: [14, 16, 19], gaps: [4, 10], cvcLength: 3, cvcLabel: 'CVV',
    patterns: [[300, 305], '36', '38', '39'],
  },
  { brand: 'jcb', name: 'JCB', lengths: [16, 17, 18, 19], gaps: G16, cvcLength: 3, cvcLabel: 'CVV', patterns: ['2131', '1800', [3528, 3589]] },
  {
    brand: 'discover', name: 'Discover', lengths: [16, 19], gaps: G16, cvcLength: 3, cvcLabel: 'CID',
    patterns: ['6011', [644, 649], '65'],
  },
  { brand: 'mastercard', name: 'Mastercard', lengths: [16], gaps: G16, cvcLength: 3, cvcLabel: 'CVC', patterns: [[51, 55], [2221, 2720]] },
  { brand: 'visa', name: 'Visa', lengths: [13, 16, 19], gaps: G16, cvcLength: 3, cvcLabel: 'CVV', patterns: ['4'] },
]

/** Used when the brand is unknown: accepts any common length and 3 or 4 CVC digits. */
export const UNKNOWN_BRAND_INFO: Omit<BrandInfo, 'brand'> = {
  name: '', lengths: [12, 13, 14, 15, 16, 17, 18, 19], gaps: G16, cvcLength: 4, cvcLabel: 'CVV',
}

export const onlyDigits = (value: string) => value.replace(/\D/g, '')

function matches(digits: string, pattern: Pattern): boolean {
  if (typeof pattern === 'string') return digits.startsWith(pattern)
  const len = String(pattern[0]).length
  if (digits.length < len) return false
  const prefix = Number(digits.slice(0, len))
  return prefix >= pattern[0] && prefix <= pattern[1]
}

/** Detects the brand from the first digits. Returns undefined until a pattern fully matches. */
export function detectBrand(number: string): Brand | undefined {
  const digits = onlyDigits(number)
  return BRANDS.find((b) => b.patterns.some((p) => matches(digits, p)))?.brand
}

export function getBrandInfo(brand: Brand): BrandInfo {
  const def = BRANDS.find((b) => b.brand === brand)
  if (!def) throw new Error(`[react-credit-card-brazil] unknown brand "${brand}"`)
  const { patterns, ...info } = def
  return info
}

export const BRAND_LIST: readonly Brand[] = BRANDS.map((b) => b.brand)
