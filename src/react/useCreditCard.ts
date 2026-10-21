"use client"
import {
  useId, useLayoutEffect, useRef, useState,
  type ChangeEvent, type FocusEvent, type InputHTMLAttributes, type Ref, type RefCallback,
} from 'react'
import {
  detectBrand, formatCardNumber, formatCpf, formatCvc, formatExpiry, getBrandInfo, onlyDigits, UNKNOWN_BRAND_INFO,
  validateCpf, validateCvc, validateExpiry, validateNumber, type Brand,
} from '../core'
import type { BankConfig } from '../banks/types'
import { useLabels } from './CardProvider'
import type { Labels } from './labels'
import { useCardInfo, type CardInfoOptions } from './useCardInfo'

export type CardField = 'number' | 'name' | 'expiry' | 'cvc' | 'cpf'

/** number, cvc and cpf hold digits only; expiry holds "MM/AA". */
export interface CardValues {
  number: string
  name: string
  expiry: string
  cvc: string
  cpf: string
}

export type CardErrors = Partial<Record<CardField, string>>

export interface CardChangeMeta {
  brand?: Brand
  bank?: BankConfig
  isValid: boolean
  errors: CardErrors
}

export interface UseCreditCardOptions extends Omit<CardInfoOptions, 'bank'> {
  /** Initial values (uncontrolled mode) */
  defaultValues?: Partial<CardValues>
  /** Current values (controlled mode); pair with onChange */
  values?: Partial<CardValues>
  onChange?: (values: CardValues, meta: CardChangeMeta) => void
  /** Fields that take part in validation (default: number, name, expiry, cvc) */
  fields?: CardField[]
  labels?: Labels
}

export type InputProps = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }

const EMPTY: CardValues = { number: '', name: '', expiry: '', cvc: '', cpf: '' }
const AUTOCOMPLETE: Record<CardField, string> = { number: 'cc-number', name: 'cc-name', expiry: 'cc-exp', cvc: 'cc-csc', cpf: 'off' }
const DEFAULT_FIELDS: CardField[] = ['number', 'name', 'expiry', 'cvc']

const brandInfo = (brand?: Brand) => (brand ? getBrandInfo(brand) : UNKNOWN_BRAND_INFO)

function normalize(field: CardField, raw: string, values: CardValues): string {
  switch (field) {
    case 'number': {
      const digits = onlyDigits(raw)
      return digits.slice(0, Math.max(...brandInfo(detectBrand(digits)).lengths))
    }
    case 'expiry': return formatExpiry(raw)
    case 'cvc': return formatCvc(raw, detectBrand(values.number))
    case 'cpf': return onlyDigits(raw).slice(0, 11)
    case 'name': return raw.replace(/\d/g, '').slice(0, 26) // cards print at most 26 characters
  }
}

function validate(values: CardValues, fields: CardField[], brand: Brand | undefined, labels: Labels): CardErrors {
  const errors: CardErrors = {}
  const checks: Record<CardField, () => boolean> = {
    number: () => validateNumber(values.number),
    name: () => values.name.trim().length >= 2,
    expiry: () => validateExpiry(values.expiry),
    cvc: () => validateCvc(values.cvc, brand),
    cpf: () => validateCpf(values.cpf),
  }
  for (const field of fields) {
    if (!values[field].trim()) errors[field] = labels.errors.required
    else if (!checks[field]()) errors[field] = labels.errors[field]
  }
  return errors
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) (ref as { current: T | null }).current = value
}

/**
 * Headless credit card state. Spread `getInputProps(field)` on any input and `cardProps` on <CreditCard />.
 * Never stores, sends or logs card data: it only lives in React state.
 */
export function useCreditCard(options: UseCreditCardOptions = {}) {
  const { defaultValues, values: controlled, onChange, fields = DEFAULT_FIELDS, banks, resolveBank } = options
  const labels = useLabels(options.labels)
  const baseId = useId()
  const [inner, setInner] = useState<CardValues>({ ...EMPTY, ...defaultValues })
  const [focused, setFocused] = useState<CardField | null>(null)
  const [touched, setTouched] = useState<Partial<Record<CardField, boolean>>>({})
  const inputs = useRef<Partial<Record<CardField, HTMLInputElement | null>>>({})
  const caret = useRef<{ field: CardField; pos: number } | null>(null)

  const values: CardValues = controlled ? { ...EMPTY, ...controlled } : inner
  const { brand, bank } = useCardInfo(values.number, { banks, resolveBank })
  const allErrors = validate(values, fields, brand, labels)
  const isValid = Object.keys(allErrors).length === 0
  const errors: CardErrors = Object.fromEntries(Object.entries(allErrors).filter(([f]) => touched[f as CardField]))

  const formatted: CardValues = {
    ...values,
    number: formatCardNumber(values.number, brand),
    cpf: formatCpf(values.cpf),
  }

  // Formatting inserts spaces/dots: put the caret back after the same number of digits.
  useLayoutEffect(() => {
    const pending = caret.current
    caret.current = null
    const el = pending && inputs.current[pending.field]
    if (el && document.activeElement === el) el.setSelectionRange(pending.pos, pending.pos)
  })

  const setValues = (next: CardValues) => {
    if (!controlled) setInner(next)
    if (onChange) {
      const nextBrand = detectBrand(next.number)
      const nextErrors = validate(next, fields, nextBrand, labels)
      // bank is the one on screen; it can lag one keystroke behind while an async resolver runs.
      onChange(next, { brand: nextBrand, bank, isValid: Object.keys(nextErrors).length === 0, errors: nextErrors })
    }
  }

  const setValue = (field: CardField, raw: string) => setValues({ ...values, [field]: normalize(field, raw, values) })

  const display = (field: CardField, value: string) =>
    field === 'number' ? formatCardNumber(value) : field === 'cpf' ? formatCpf(value) : value

  const maxLength = (field: CardField): number => {
    const info = brandInfo(brand)
    const longest = Math.max(...info.lengths)
    return { number: longest + info.gaps.filter((g) => g < longest).length, name: 26, expiry: 5, cvc: info.cvcLength, cpf: 14 }[field]
  }

  const errorId = (field: CardField) => `${baseId}-${field}-error`
  const inputId = (field: CardField) => `${baseId}-${field}`

  function getInputProps(field: CardField, user: InputProps = {}): InputProps {
    const { onChange: userChange, onFocus: userFocus, onBlur: userBlur, ref: userRef, ...rest } = user
    const hasError = !!errors[field]
    const ref: RefCallback<HTMLInputElement> = (el) => {
      inputs.current[field] = el
      assignRef(userRef, el)
    }
    return {
      id: inputId(field),
      name: field,
      type: 'text',
      inputMode: field === 'name' ? 'text' : 'numeric',
      autoComplete: AUTOCOMPLETE[field],
      autoCorrect: 'off',
      spellCheck: false,
      maxLength: maxLength(field),
      value: formatted[field],
      'aria-invalid': hasError || undefined,
      'aria-describedby': hasError ? errorId(field) : undefined,
      ...rest,
      ref,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value
        const next = normalize(field, raw, values)
        const shown = display(field, next)
        const at = e.target.selectionStart ?? raw.length
        if (at < raw.length && (field === 'number' || field === 'cpf')) {
          let digits = onlyDigits(raw.slice(0, at)).length
          let pos = 0
          while (pos < shown.length && digits > 0) if (/\d/.test(shown[pos++] ?? '')) digits--
          caret.current = { field, pos }
        }
        e.target.value = shown // form libraries reading e.target.value get the formatted value
        setValues({ ...values, [field]: next })
        userChange?.(e)
      },
      onFocus: (e: FocusEvent<HTMLInputElement>) => {
        setFocused(field)
        userFocus?.(e)
      },
      onBlur: (e: FocusEvent<HTMLInputElement>) => {
        setFocused((f) => (f === field ? null : f))
        setTouched((t) => (t[field] ? t : { ...t, [field]: true }))
        userBlur?.(e)
      },
    }
  }

  return {
    values,
    formatted,
    brand,
    bank,
    errors,
    isValid,
    focused,
    setFocused,
    setValue,
    getInputProps,
    getLabelProps: (field: CardField) => ({ htmlFor: inputId(field), children: labels[field] }),
    getErrorProps: (field: CardField) => ({ id: errorId(field), role: 'alert' as const, children: errors[field] }),
    /** Marks every field as touched so all errors show (call on submit). */
    touchAll: () => setTouched(Object.fromEntries(fields.map((f) => [f, true]))),
    reset: () => {
      setTouched({})
      setFocused(null)
      setValues({ ...EMPTY, ...defaultValues })
    },
    cardProps: {
      number: values.number,
      name: values.name,
      expiry: values.expiry,
      cvc: values.cvc,
      focused,
      bank: bank ?? null,
      valid: isValid,
    },
  }
}

export type CreditCardState = ReturnType<typeof useCreditCard>
