import { describe, expect, it } from 'vitest'
import bins from '../data/bins.json'
import { banks } from '../src/banks'
import { contrastRatio, defineBanks, loadBins } from '../src/core'

const REQUIRED = [
  'nubank', 'itau', 'bradesco', 'banco-do-brasil', 'caixa', 'santander', 'inter', 'c6', 'btg', 'xp', 'picpay',
  'mercado-pago', 'pagbank', 'neon', 'next', 'original', 'pan', 'will-bank', 'digio', 'safra', 'sicredi', 'sicoob',
  'banrisul', 'brb', 'bnb', 'agibank', 'mercantil', 'porto-bank', 'credicard', 'carrefour', 'iti',
]

describe('banks', () => {
  it('has every required bank', () => {
    expect(banks.map((b) => b.slug).sort()).toEqual([...REQUIRED].sort())
  })

  it.each(banks.map((b) => [b.slug, b] as const))('%s ink has AA contrast on both gradient ends', (_, bank) => {
    const { ink, cardFrom, cardTo } = bank.colors
    expect(contrastRatio(ink, cardFrom)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(ink, cardTo)).toBeGreaterThanOrEqual(4.5)
  })

  it('ships no BINs by default (no official public source)', () => {
    expect(banks.every((b) => !b.bins?.length)).toBe(true)
  })

  it('logos are WebP data URIs or absent', () => {
    for (const bank of banks) {
      for (const src of Object.values(bank.logo ?? {})) expect(src).toMatch(/^data:image\/webp;base64,/)
    }
  })

  it('community bins.json only points at known banks and plugs into loadBins', () => {
    const slugs = new Set(banks.map((b) => b.slug))
    expect(Object.values(bins).every((s) => slugs.has(s))).toBe(true)
    const index = defineBanks(loadBins(bins, banks))
    expect(index.find('5162920000000000')?.slug).toBe('nubank')
  })
})
