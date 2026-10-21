"use client"
import { useState, type FormEvent } from 'react'
import type { InstallmentOptions } from '../core'
import { CreditCard, type CreditCardProps } from './CreditCard'
import { Installments } from './Installments'
import { useCreditCard, type CardChangeMeta, type CardField, type CardValues, type UseCreditCardOptions } from './useCreditCard'

export interface CardFormProps extends UseCreditCardOptions {
  /** Called with valid data only. Send it to your gateway's tokenizer, never to your own server. */
  onSubmit: (values: CardValues & { installments: number }, meta: CardChangeMeta) => void
  /** Total in BRL: shows the installments picker */
  amount?: number
  installments?: InstallmentOptions
  /** Shows the CPF field (adds it to validation) */
  showCpf?: boolean
  submitLabel?: string
  /** Props for the card preview */
  card?: Omit<CreditCardProps, keyof ReturnType<typeof useCreditCard>['cardProps'] | 'banks' | 'resolveBank' | 'labels'>
  className?: string
}

/** Ready-made form built on useCreditCard. A shortcut only: use the hook for your own inputs. */
export function CardForm({ onSubmit, amount, installments: installmentOptions, showCpf = false, submitLabel = 'Pagar', card: cardOptions, className, ...options }: CardFormProps) {
  const fields: CardField[] = options.fields ?? (showCpf ? ['number', 'name', 'expiry', 'cvc', 'cpf'] : ['number', 'name', 'expiry', 'cvc'])
  const card = useCreditCard({ ...options, fields })
  const [count, setCount] = useState(1)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    card.touchAll()
    if (card.isValid) onSubmit({ ...card.values, installments: count }, { brand: card.brand, bank: card.bank, isValid: true, errors: {} })
  }

  const field = (name: CardField) => (
    <div className="rcc-form__field" data-field={name}>
      <label {...card.getLabelProps(name)} />
      <input {...card.getInputProps(name)} />
      {card.errors[name] && <p className="rcc-form__error" {...card.getErrorProps(name)} />}
    </div>
  )

  return (
    <form className={['rcc-form', className].filter(Boolean).join(' ')} onSubmit={submit} noValidate>
      <CreditCard {...cardOptions} {...card.cardProps} banks={options.banks} labels={options.labels} />
      {field('number')}
      {field('name')}
      <div className="rcc-form__row">
        {field('expiry')}
        {field('cvc')}
      </div>
      {showCpf && field('cpf')}
      {amount != null && (
        <div className="rcc-form__field">
          <Installments amount={amount} {...installmentOptions} value={count} onChange={setCount} />
        </div>
      )}
      <button type="submit" className="rcc-form__submit">{submitLabel}</button>
    </form>
  )
}
