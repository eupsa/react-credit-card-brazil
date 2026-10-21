import type { Bank, BankConfig } from '../banks/types'
import { onlyDigits } from './brands'

export function defineBank(config: BankConfig): Bank {
  return {
    ...config,
    withBins: (bins) => defineBank({ ...config, bins: [...(config.bins ?? []), ...bins] }),
  }
}

export interface BankIndex {
  banks: readonly BankConfig[]
  /** Longest matching prefix wins (8 digits beats 6, which beats 4). */
  find(number: string): BankConfig | undefined
}

const isPrefix = (p: string) => /^\d{4,8}$/.test(p)

export function defineBanks(banks: readonly BankConfig[]): BankIndex {
  const byPrefix = new Map<string, BankConfig>()
  for (const bank of banks) {
    for (const prefix of bank.bins ?? []) {
      if (!isPrefix(prefix)) throw new Error(`[react-credit-card-brazil] ${bank.slug}: BIN "${prefix}" must have 4 to 8 digits`)
      byPrefix.set(prefix, bank)
    }
  }
  return {
    banks,
    find(number) {
      const digits = onlyDigits(number)
      for (let len = Math.min(8, digits.length); len >= 4; len--) {
        const bank = byPrefix.get(digits.slice(0, len))
        if (bank) return bank
      }
      return undefined
    },
  }
}

/**
 * Attaches BINs from a `{ "<prefix>": "<slug>" }` map to the matching banks.
 * Prefixes whose slug is not in `banks` are ignored.
 */
export function loadBins(json: Readonly<Record<string, string>>, banks: readonly Bank[]): Bank[] {
  const bySlug = new Map<string, string[]>()
  for (const [prefix, slug] of Object.entries(json)) {
    if (isPrefix(prefix)) bySlug.set(slug, [...(bySlug.get(slug) ?? []), prefix])
  }
  return banks.map((bank) => {
    const prefixes = bySlug.get(bank.slug)
    return prefixes ? bank.withBins(prefixes) : bank
  })
}

export type ResolveBank = (bin: string) => Promise<BankConfig | null>

/** Wraps a resolver with a per-BIN cache. Only queries with 6+ digits; the key is the first 6. */
export function cacheResolver(resolve: ResolveBank): (number: string) => Promise<BankConfig | null> | undefined {
  const cache = new Map<string, Promise<BankConfig | null>>()
  return (number) => {
    const bin = onlyDigits(number).slice(0, 6)
    if (bin.length < 6) return undefined
    let hit = cache.get(bin)
    if (!hit) {
      hit = resolve(bin).catch(() => {
        cache.delete(bin) // let a later keystroke retry after a network error
        return null
      })
      cache.set(bin, hit)
    }
    return hit
  }
}
