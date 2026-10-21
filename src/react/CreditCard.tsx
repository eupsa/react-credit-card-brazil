"use client"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { getBrandInfo, isDarkSurface, onlyDigits, UNKNOWN_BRAND_INFO, type Brand, type ResolveBank } from '../core'
import type { BankConfig } from '../banks/types'
import { useCardDefaults, useLabels } from './CardProvider'
import type { Labels } from './labels'
import { BrandMark, Chip, Contactless } from './parts'
import { themes, type CardTheme, type ThemeName } from './themes'
import { useCardInfo } from './useCardInfo'
import type { CardField } from './useCreditCard'
import { useCard3D } from './useTilt'

export type CardPart = 'root' | 'front' | 'back' | 'chip' | 'number' | 'name' | 'expiry' | 'brand' | 'bankLogo' | 'cvc'
export type Finish = 'glossy' | 'matte' | 'metal' | 'clear'

export interface CreditCardProps {
  /** Digits (spaces are ignored) */
  number?: string
  name?: string
  /** MM/AA */
  expiry?: string
  cvc?: string
  /** Field being edited: highlights it and, with flipOn="cvc-focus", flips on "cvc" */
  focused?: CardField | null
  /** Shown side when flipOn="manual" */
  flipped?: boolean
  /** Exposed as data-valid on the root */
  valid?: boolean

  /** Keep stable (module constant or useMemo) */
  banks?: readonly BankConfig[]
  resolveBank?: ResolveBank
  /** Skip detection: a bank to show, or null for none */
  bank?: BankConfig | null

  theme?: ThemeName | CardTheme
  /** auto: detected bank colors; theme: ignore the bank; logo-only: theme colors + bank logo */
  bankStyle?: 'auto' | 'theme' | 'logo-only'
  finish?: Finish
  /** Show only the first 4 and last 4 digits */
  maskMiddle?: boolean
  /** Max tilt in degrees on hover (default 10). 0 turns 3D tilt off. */
  maxTilt?: number
  /** Tilt with the phone's motion sensors. On iOS call requestGyroPermission() from a click first. */
  gyro?: boolean
  flipOn?: 'cvc-focus' | 'click' | 'manual'
  /** Max width (number = px). The card fills its container up to this width. */
  size?: number | string
  labels?: Labels
  /** Drop the library classes; only the structure and data-* attributes stay */
  unstyled?: boolean
  className?: string
  classNames?: Partial<Record<CardPart, string>>
  style?: CSSProperties

  renderBankLogo?: (bank: BankConfig, src: string | undefined) => ReactNode
  renderBrandLogo?: (brand: Brand) => ReactNode
  renderChip?: () => ReactNode
  renderBack?: (ctx: { cvc: string; brand?: Brand; labels: Labels }) => ReactNode

  onBrandChange?: (brand: Brand | undefined) => void
  onBankChange?: (bank: BankConfig | undefined) => void
  onFlip?: (flipped: boolean) => void
}

const FRONT_FIELDS: CardField[] = ['number', 'name', 'expiry']

function useOnChange<T>(value: T, callback: ((value: T) => void) | undefined) {
  const prev = useRef(value)
  useEffect(() => {
    if (Object.is(prev.current, value)) return
    prev.current = value
    callback?.(value)
  }, [value, callback])
}

function cardDigits(number: string, brand: Brand | undefined, maskMiddle: boolean) {
  const { lengths, gaps } = brand ? getBrandInfo(brand) : UNKNOWN_BRAND_INFO
  const digits = onlyDigits(number)
  const total = Math.max(brand ? Math.min(...lengths) : 16, digits.length)
  const cells: { char: string; filled: boolean; gap: boolean }[] = []
  for (let i = 0; i < total; i++) {
    const filled = i < digits.length
    const masked = maskMiddle && filled && i >= 4 && i < digits.length - 4
    cells.push({ char: filled ? (masked ? '•' : digits[i] ?? '') : '•', filled, gap: gaps.includes(i) })
  }
  return cells
}

export function CreditCard(props: CreditCardProps) {
  const {
    number = '', name = '', expiry = '', cvc = '', focused = null, valid,
    banks, resolveBank, bankStyle = 'auto', finish = 'glossy', maskMiddle = false, maxTilt = 10, gyro = false,
    flipOn = 'cvc-focus', size, unstyled = false, className, classNames = {}, style,
    renderBankLogo, renderBrandLogo, renderChip, renderBack, onBrandChange, onBankChange, onFlip,
  } = props
  const defaults = useCardDefaults()
  const labels = useLabels(props.labels)
  const { brand, bank: detected } = useCardInfo(number, { banks, resolveBank, bank: props.bank })
  const bank = bankStyle === 'theme' ? undefined : detected

  const [clickFlipped, setClickFlipped] = useState(false)
  const flipped = flipOn === 'manual' ? !!props.flipped : flipOn === 'click' ? clickFlipped : focused === 'cvc'
  const { ref: cardRef, handlers, flipped: shownFlipped, is3D, instant, tilting, flipping } = useCard3D({ flipped, maxTilt, gyro })

  useOnChange(brand, onBrandChange)
  useOnChange(bank, onBankChange)
  useOnChange(shownFlipped, onFlip)

  const themeProp = props.theme ?? defaults.theme ?? 'ipanema'
  const theme: CardTheme = typeof themeProp === 'string' ? themes[themeProp] : themeProp
  const colors = bank && bankStyle === 'auto' ? { ...bank.colors, accent: bank.colors.accent ?? bank.colors.ink } : theme
  const logoSrc = bank?.logo && (isDarkSurface(colors.cardFrom, colors.cardTo) ? bank.logo.dark ?? bank.logo.light : bank.logo.light ?? bank.logo.dark)

  // Animated frame that slides to the focused field on the front.
  const parts = useRef<Partial<Record<CardField, HTMLElement | null>>>({})
  const [frame, setFrame] = useState<CSSProperties | null>(null)
  useLayoutEffect(() => {
    const el = focused && FRONT_FIELDS.includes(focused) ? parts.current[focused] : null
    setFrame(el ? { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight } : null)
  }, [focused, number, name, expiry, brand])

  const cls = (part: CardPart | null, base: string) =>
    [unstyled ? '' : base, part ? classNames[part] : ''].filter(Boolean).join(' ') || undefined

  const digits = onlyDigits(number)
  const brandName = brand && getBrandInfo(brand).name
  const summary = labels.cardSummary({ brand: brandName, bank: bank?.name, last4: digits.length >= 12 ? digits.slice(-4) : undefined })
  const cells = cardDigits(number, brand, maskMiddle)

  const vars = {
    '--rcc-card-from': colors.cardFrom,
    '--rcc-card-to': colors.cardTo,
    '--rcc-ink': colors.ink,
    '--rcc-accent': colors.accent,
    ...(size != null && { '--rcc-width': typeof size === 'number' ? `${size}px` : size }),
    ...style,
  } as CSSProperties

  const flipToggle = flipOn === 'click' ? () => setClickFlipped((f) => !f) : undefined

  return (
    <div
      ref={cardRef}
      className={[cls('root', 'rcc'), className].filter(Boolean).join(' ') || undefined}
      style={vars}
      role="img"
      aria-label={summary}
      data-brand={brand}
      data-bank={bank?.slug}
      data-flipped={shownFlipped || undefined}
      data-focused={focused ?? undefined}
      data-valid={valid === undefined ? undefined : String(valid)}
      data-finish={finish}
      data-texture={bank && bankStyle === 'auto' ? 'none' : theme.texture}
      data-3d={is3D || undefined}
      data-instant={instant || undefined}
      data-tilting={tilting || undefined}
      data-flipping={flipping || undefined}
      onClick={flipToggle}
      {...handlers}
    >
      <div className={cls(null, 'rcc__scene')} aria-hidden="true">
        <div className={cls(null, 'rcc__card')} data-rcc-card="">
          <div className={cls('front', 'rcc__face rcc__front')}>
            <div className={cls(null, 'rcc__texture')} />
            <div className={cls(null, 'rcc__top')}>
              <div className={cls('bankLogo', 'rcc__bank')}>
                {bank && (renderBankLogo ? renderBankLogo(bank, logoSrc) : (
                  <>
                    {logoSrc && <img className={cls(null, 'rcc__bank-logo')} src={logoSrc} alt="" draggable={false} />}
                    <span className={cls(null, 'rcc__bank-name')}>{bank.shortName ?? bank.name}</span>
                  </>
                ))}
              </div>
              <Contactless className={cls(null, 'rcc__nfc')} />
            </div>
            <div className={cls('chip', 'rcc__chip')}>{renderChip ? renderChip() : <Chip />}</div>
            <div
              ref={(el) => { parts.current.number = el }}
              className={cls('number', 'rcc__number')}
              data-active={focused === 'number' || undefined}
            >
              {cells.map((c, i) => (
                <span key={i} className={cls(null, c.gap ? 'rcc__digit rcc__digit--gap' : 'rcc__digit')} data-filled={c.filled || undefined}>
                  {c.char}
                </span>
              ))}
            </div>
            <div className={cls(null, 'rcc__bottom')}>
              <div
                ref={(el) => { parts.current.name = el }}
                className={cls('name', 'rcc__name')}
                data-active={focused === 'name' || undefined}
                data-filled={!!name || undefined}
              >
                {name || labels.namePlaceholder}
              </div>
              <div
                ref={(el) => { parts.current.expiry = el }}
                className={cls('expiry', 'rcc__expiry')}
                data-active={focused === 'expiry' || undefined}
              >
                <span className={cls(null, 'rcc__caption')}>{labels.expiryCaption}</span>
                <span data-filled={!!expiry || undefined}>{expiry || 'MM/AA'}</span>
              </div>
              <div className={cls('brand', 'rcc__brand')}>
                {brand && (renderBrandLogo ? renderBrandLogo(brand) : <BrandMark brand={brand} />)}
              </div>
            </div>
            {frame && <div className={cls(null, 'rcc__frame')} style={frame} />}
            <div className={cls(null, 'rcc__sheen')} />
          </div>
          <div className={cls('back', 'rcc__face rcc__back')}>
            {renderBack ? renderBack({ cvc, brand, labels }) : (
              <>
                <div className={cls(null, 'rcc__stripe')} />
                <div className={cls(null, 'rcc__signature')}>
                  <div className={cls('cvc', 'rcc__cvc')} data-active={focused === 'cvc' || undefined}>
                    {cvc || '•'.repeat(brand ? getBrandInfo(brand).cvcLength : 3)}
                  </div>
                </div>
                <div className={cls(null, 'rcc__hologram')} />
              </>
            )}
            <div className={cls(null, 'rcc__sheen')} />
          </div>
        </div>
      </div>
      <div className={cls(null, 'rcc__shadow')} aria-hidden="true" />
    </div>
  )
}
