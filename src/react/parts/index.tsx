"use client"
import { useId } from 'react'
import type { Brand } from '../../core'

/** Gold EMV chip. */
export function Chip({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg className={className} viewBox="0 0 50 38" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6E3A1" />
          <stop offset=".45" stopColor="#D9B45A" />
          <stop offset="1" stopColor="#A9822E" />
        </linearGradient>
      </defs>
      <rect x=".5" y=".5" width="49" height="37" rx="6" fill={`url(#${id}g)`} stroke="#8C6A22" strokeOpacity=".5" />
      <path
        d="M0 13h16m-16 12h16m18-12h16m-16 12h16M16 0v38m18-38v38M16 13c3-3 15-3 18 0M16 25c3 3 15 3 18 0"
        fill="none" stroke="#7A5A1A" strokeOpacity=".55" strokeWidth="1.1"
      />
    </svg>
  )
}

/** Contactless (NFC) waves. */
export function Contactless({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M7 8.5a5 5 0 0 1 0 7" />
        <path d="M10.5 6a8.5 8.5 0 0 1 0 12" />
        <path d="M14 3.5a12 12 0 0 1 0 17" />
      </g>
    </svg>
  )
}

const WORDMARKS: Record<Brand, string> = {
  visa: 'VISA', mastercard: 'mastercard', elo: 'elo', hipercard: 'Hipercard', hiper: 'Hiper', amex: 'AMEX',
  diners: 'Diners Club', jcb: 'JCB', cabal: 'cabal', discover: 'DISCOVER',
}

/**
 * Text wordmark for the card brand. Official brand artwork is trademarked and not bundled:
 * pass `renderBrandLogo` to use your own licensed SVGs.
 */
export function BrandMark({ brand, className }: { brand: Brand; className?: string }) {
  return <span className={className} data-brand-mark={brand}>{WORDMARKS[brand]}</span>
}
