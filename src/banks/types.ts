export interface BankColors {
  /** Main brand color */
  primary: string
  secondary?: string
  /** Card gradient start */
  cardFrom: string
  /** Card gradient end */
  cardTo: string
  /** Text color on the card (AA contrast against both gradient ends) */
  ink: string
  /** Ring around the focused field */
  accent?: string
}

export interface BankConfig {
  slug: string
  name: string
  shortName?: string
  colors: BankColors
  /** light = for light backgrounds, dark = for dark backgrounds */
  logo?: { light?: string; dark?: string }
  /** 4 to 8 digit prefixes */
  bins?: string[]
}

export interface Bank extends BankConfig {
  /** Returns a copy of this bank with the given BIN prefixes added. */
  withBins(bins: string[]): Bank
}
