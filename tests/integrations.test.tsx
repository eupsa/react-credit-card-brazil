import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field, Form, Formik } from 'formik'
import type { ComponentProps } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { CardForm, CreditCard, Installments, useCreditCard } from '../src/react'

describe('react-hook-form', () => {
  it('register: RHF receives the formatted value and the card flips on CVC', async () => {
    const onSubmit = vi.fn()
    function Demo() {
      const card = useCreditCard()
      const { register, handleSubmit } = useForm<{ number: string; cvc: string }>()
      return (
        <form onSubmit={handleSubmit(onSubmit)}>
          <CreditCard {...card.cardProps} maxTilt={0} />
          <input aria-label="number" {...card.getInputProps('number', register('number'))} />
          <input aria-label="cvc" {...card.getInputProps('cvc', register('cvc'))} />
          <button type="submit">ok</button>
        </form>
      )
    }
    const user = userEvent.setup()
    render(<Demo />)
    await user.type(screen.getByLabelText('number'), '4111111111111111')
    await user.click(screen.getByLabelText('cvc'))
    expect(screen.getByRole('img').getAttribute('data-focused')).toBe('cvc')
    await user.type(screen.getByLabelText('cvc'), '1234')
    await user.click(screen.getByText('ok'))
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ number: '4111 1111 1111 1111', cvc: '123' })
  })

  it('Controller: the field value and the hook stay in sync', async () => {
    function Demo() {
      const card = useCreditCard()
      const { control, watch } = useForm({ defaultValues: { number: '' } })
      return (
        <>
          <Controller name="number" control={control} render={({ field }) => <input aria-label="number" {...card.getInputProps('number', field)} />} />
          <output data-testid="rhf">{watch('number')}</output>
          <output data-testid="hook">{card.values.number}</output>
        </>
      )
    }
    const user = userEvent.setup()
    render(<Demo />)
    await user.type(screen.getByLabelText('number'), '5555555555554444')
    expect(screen.getByLabelText('number')).toHaveProperty('value', '5555 5555 5555 4444')
    expect(screen.getByTestId('rhf').textContent).toBe('5555 5555 5555 4444')
    expect(screen.getByTestId('hook').textContent).toBe('5555555555554444')
  })
})

describe('Formik', () => {
  it('Field render prop keeps Formik state and the card in sync', async () => {
    const onSubmit = vi.fn()
    function Demo() {
      const card = useCreditCard()
      return (
        <Formik initialValues={{ expiry: '' }} onSubmit={onSubmit}>
          <Form>
            <CreditCard {...card.cardProps} maxTilt={0} />
            <Field name="expiry">
              {({ field }: { field: ComponentProps<'input'> }) => <input aria-label="expiry" {...card.getInputProps('expiry', field)} />}
            </Field>
            <button type="submit">ok</button>
          </Form>
        </Formik>
      )
    }
    const user = userEvent.setup()
    render(<Demo />)
    await user.type(screen.getByLabelText('expiry'), '1229')
    expect(screen.getByRole('img').textContent).toContain('12/29')
    await user.click(screen.getByText('ok'))
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ expiry: '12/29' })
  })
})

describe('CardForm', () => {
  it('submits only valid data, with installments', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<CardForm onSubmit={onSubmit} amount={300} showCpf card={{ maxTilt: 0 }} />)
    await user.click(screen.getByText('Pagar'))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getAllByRole('alert').length).toBeGreaterThan(0)

    await user.type(screen.getByLabelText('Número do cartão'), '4111111111111111')
    await user.type(screen.getByLabelText('Nome impresso no cartão'), 'Ana Souza')
    await user.type(screen.getByLabelText('Validade'), '1239')
    await user.type(screen.getByLabelText('Código de segurança'), '123')
    await user.type(screen.getByLabelText('CPF do titular'), '52998224725')
    await user.selectOptions(screen.getByLabelText('Parcelamento'), '3')
    await user.click(screen.getByText('Pagar'))
    expect(onSubmit).toHaveBeenCalledWith(
      { number: '4111111111111111', name: 'Ana Souza', expiry: '12/39', cvc: '123', cpf: '52998224725', installments: 3 },
      expect.objectContaining({ brand: 'visa', isValid: true }),
    )
  })
})

describe('Installments', () => {
  it('lists interest-free and interest options', () => {
    render(<Installments amount={1000} max={6} rate={0.0199} freeUpTo={3} />)
    const options = screen.getAllByRole('option').map((o) => o.textContent)
    expect(options[0]).toMatch(/^À vista/)
    expect(options[2]).toMatch(/^3x de .* sem juros$/)
    expect(options[5]).toMatch(/^6x de .*\(total/)
  })

  it('accepts a render function for custom UIs', () => {
    render(<Installments amount={100}>{(list) => <p>{list.length} opções</p>}</Installments>)
    expect(screen.getByText('12 opções')).toBeTruthy()
  })
})
