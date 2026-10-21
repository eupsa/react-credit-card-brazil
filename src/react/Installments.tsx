"use client"
import { useId, type SelectHTMLAttributes } from 'react'
import { getInstallments, type Installment, type InstallmentOptions } from '../core'

export interface InstallmentsProps extends InstallmentOptions, Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange' | 'children'> {
  /** Total in BRL */
  amount: number
  value?: number
  onChange?: (count: number, installment: Installment) => void
  label?: string
  /** Render your own control (radio list, cards...) from the computed list */
  children?: (list: Installment[]) => React.ReactNode
}

/** "3x de R$ 33,34 sem juros" picker. Uses a native <select> unless you pass a render function. */
export function Installments({ amount, max, rate, freeUpTo, minValue, value, onChange, label = 'Parcelamento', children, id, ...rest }: InstallmentsProps) {
  const autoId = useId()
  const list = getInstallments(amount, { max, rate, freeUpTo, minValue })
  if (children) return <>{children(list)}</>
  const selectId = id ?? autoId
  return (
    <>
      <label htmlFor={selectId}>{label}</label>
      <select
        {...rest}
        id={selectId}
        value={value ?? 1}
        onChange={(e) => {
          const picked = list.find((i) => i.count === Number(e.target.value))
          if (picked) onChange?.(picked.count, picked)
        }}
      >
        {list.map((i) => (
          <option key={i.count} value={i.count}>{i.label}</option>
        ))}
      </select>
    </>
  )
}
