import TextField from '@mui/material/TextField'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, Form, Formik } from 'formik'
import { useState, type ComponentProps } from 'react'
import { Controller, useForm } from 'react-hook-form'
import bins from '../data/bins.json'
import { banks } from '../src/banks'
import { CardForm, CreditCard, Installments, loadBins, useCreditCard, type CardField, type CreditCardState } from '../src/react'

const meta: Meta = { title: 'Integrações' }
export default meta
type Story = StoryObj

// Module constant: the bank list must be stable between renders.
const BANKS = loadBins(bins, banks)
const FIELDS: CardField[] = ['number', 'name', 'expiry', 'cvc']
const col = { display: 'grid', gap: 12, maxWidth: 380 } as const

export const HtmlPuro: Story = {
  name: 'HTML puro',
  render: function Render() {
    const card = useCreditCard({ banks: BANKS })
    return (
      <form style={col} onSubmit={(e) => { e.preventDefault(); card.touchAll() }}>
        <CreditCard {...card.cardProps} />
        {FIELDS.map((f) => (
          <div key={f} style={{ display: 'grid', gap: 4 }}>
            <label {...card.getLabelProps(f)} />
            <input {...card.getInputProps(f)} style={{ padding: 10, fontSize: 16 }} />
            {card.errors[f] && <small style={{ color: '#dc2626' }} {...card.getErrorProps(f)} />}
          </div>
        ))}
        <button type="submit">Pagar</button>
      </form>
    )
  },
}

type FormValues = Record<CardField, string>

export const ReactHookFormRegister: Story = {
  name: 'react-hook-form (register)',
  render: function Render() {
    const card = useCreditCard({ banks: BANKS })
    const { register, handleSubmit } = useForm<FormValues>()
    const [sent, setSent] = useState('')
    return (
      // Send the data to your gateway's tokenizer; it is only shown here for the demo.
      <form style={col} onSubmit={handleSubmit((data) => setSent(JSON.stringify({ ...data, cvc: '•••' })))}>
        <CreditCard {...card.cardProps} />
        {FIELDS.map((f) => (
          <div key={f} style={{ display: 'grid', gap: 4 }}>
            <label {...card.getLabelProps(f)} />
            <input {...card.getInputProps(f, register(f))} style={{ padding: 10, fontSize: 16 }} />
          </div>
        ))}
        <button type="submit">Enviar</button>
        <code>{sent}</code>
      </form>
    )
  },
}

export const ReactHookFormController: Story = {
  name: 'react-hook-form (Controller)',
  render: function Render() {
    const card = useCreditCard({ banks: BANKS })
    const { control } = useForm<FormValues>({ defaultValues: { number: '', name: '', expiry: '', cvc: '' } })
    return (
      <form style={col}>
        <CreditCard {...card.cardProps} />
        {FIELDS.map((f) => (
          <Controller
            key={f}
            name={f}
            control={control}
            render={({ field }) => (
              <div style={{ display: 'grid', gap: 4 }}>
                <label {...card.getLabelProps(f)} />
                <input {...card.getInputProps(f, field)} style={{ padding: 10, fontSize: 16 }} />
              </div>
            )}
          />
        ))}
      </form>
    )
  },
}

export const FormikStory: Story = {
  name: 'Formik',
  render: function Render() {
    const card = useCreditCard({ banks: BANKS })
    return (
      <Formik initialValues={{ number: '', name: '', expiry: '', cvc: '' }} onSubmit={() => card.touchAll()}>
        <Form style={col}>
          <CreditCard {...card.cardProps} />
          {FIELDS.map((f) => (
            <Field key={f} name={f}>
              {({ field }: { field: ComponentProps<'input'> }) => (
                <div style={{ display: 'grid', gap: 4 }}>
                  <label {...card.getLabelProps(f)} />
                  <input {...card.getInputProps(f, field)} style={{ padding: 10, fontSize: 16 }} />
                </div>
              )}
            </Field>
          ))}
        </Form>
      </Formik>
    )
  },
}

/** Same markup and classes as shadcn/ui's <Input /> (MIT), with the Tailwind classes turned into inline styles. */
function ShadcnInput({ style, ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="input"
      style={{ height: 36, width: '100%', borderRadius: 6, border: '1px solid #e4e4e7', padding: '4px 12px', fontSize: 16, background: 'transparent', color: 'inherit', boxSizing: 'border-box', ...style }}
      {...props}
    />
  )
}

export const Shadcn: Story = {
  name: 'shadcn/ui',
  render: function Render() {
    const card = useCreditCard({ banks: BANKS })
    return (
      <div style={col}>
        <CreditCard {...card.cardProps} />
        {FIELDS.map((f) => (
          <div key={f} style={{ display: 'grid', gap: 6 }}>
            <label {...card.getLabelProps(f)} style={{ fontSize: 14, fontWeight: 500 }} />
            <ShadcnInput {...card.getInputProps(f)} />
          </div>
        ))}
      </div>
    )
  },
}

/** MUI puts unknown props on the wrapper, so input attributes go through slotProps.htmlInput. */
function muiProps(card: CreditCardState, field: CardField) {
  const { ref, id, name, value, onChange, onFocus, onBlur, ...htmlInput } = card.getInputProps(field)
  return {
    id, name, value, onChange, onFocus, onBlur,
    inputRef: ref,
    label: card.getLabelProps(field).children,
    error: !!card.errors[field],
    helperText: card.errors[field],
    slotProps: { htmlInput },
  }
}

export const Mui: Story = {
  name: 'MUI',
  render: function Render() {
    const card = useCreditCard({ banks: BANKS })
    return (
      <div style={col}>
        <CreditCard {...card.cardProps} />
        {FIELDS.map((f) => <TextField key={f} {...muiProps(card, f)} />)}
      </div>
    )
  },
}

export const CardFormPronto: Story = {
  name: '<CardForm /> pronto',
  render: () => <CardForm banks={BANKS} amount={299.9} showCpf installments={{ max: 10, rate: 0.0199, freeUpTo: 3 }} onSubmit={() => {}} />,
}

export const Parcelas: Story = {
  name: '<Installments />',
  render: function Render() {
    const [count, setCount] = useState(1)
    return (
      <div style={col}>
        <Installments amount={1000} max={12} rate={0.0199} freeUpTo={3} value={count} onChange={setCount} />
      </div>
    )
  },
}
