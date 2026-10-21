"use client"
import { useEffect, useMemo, useState } from 'react'
import { cacheResolver, defineBanks, detectBrand, onlyDigits, type Brand, type ResolveBank } from '../core'
import type { BankConfig } from '../banks/types'
import { useCardDefaults } from './CardProvider'

export interface CardInfoOptions {
  /** Keep this array stable (module constant or useMemo): it is indexed when it changes. */
  banks?: readonly BankConfig[]
  /** Async lookup for BINs not in `banks`. Called once per 6-digit BIN; keep the function stable. */
  resolveBank?: ResolveBank
  /** Skips detection and shows this bank. */
  bank?: BankConfig | null
}

/** Brand + bank for a card number: static BIN table first, then the async resolver. */
export function useCardInfo(number: string, { banks, resolveBank, bank: forced }: CardInfoOptions = {}) {
  const defaults = useCardDefaults()
  const list = banks ?? defaults.banks
  const resolver = resolveBank ?? defaults.resolveBank
  const index = useMemo(() => (list ? defineBanks(list) : undefined), [list])
  const lookup = useMemo(() => (resolver ? cacheResolver(resolver) : undefined), [resolver])
  const [resolved, setResolved] = useState<Record<string, BankConfig | null>>({})

  const digits = onlyDigits(number)
  const bin = digits.slice(0, 6)
  const staticBank = index?.find(digits)
  const needsLookup = forced === undefined && !staticBank && !!lookup && bin.length === 6

  useEffect(() => {
    if (!needsLookup) return
    let alive = true
    lookup?.(bin)?.then((bank) => {
      if (alive) setResolved((r) => (r[bin] === bank ? r : { ...r, [bin]: bank }))
    })
    return () => {
      alive = false
    }
  }, [needsLookup, lookup, bin])

  const brand: Brand | undefined = detectBrand(digits)
  // Keyed by BIN, so typing past the 6th digit keeps the bank on screen (no flicker).
  const bank = forced !== undefined ? forced ?? undefined : staticBank ?? (bin.length === 6 ? resolved[bin] ?? undefined : undefined)
  return { brand, bank }
}
