import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { nubank } from '../src/banks/nubank'
import { CreditCard, defineBank, en, useCreditCard, type BankConfig, type UseCreditCardOptions } from '../src/react'

const NU = [nubank.withBins(['516292'])]

function Form(props: UseCreditCardOptions & { extraRef?: React.Ref<HTMLInputElement> }) {
  const card = useCreditCard(props)
  return (
    <form>
      <CreditCard {...card.cardProps} maxTilt={0} />
      {(['number', 'name', 'expiry', 'cvc'] as const).map((f) => (
        <div key={f}>
          <label {...card.getLabelProps(f)} />
          <input {...card.getInputProps(f, f === 'number' ? { ref: props.extraRef } : {})} />
          {card.errors[f] && <span {...card.getErrorProps(f)} />}
        </div>
      ))}
      <output data-testid="state">{JSON.stringify({ brand: card.brand, bank: card.bank?.slug, valid: card.isValid, focused: card.focused })}</output>
    </form>
  )
}

const state = () => JSON.parse(screen.getByTestId('state').textContent ?? '{}')

describe('useCreditCard', () => {
  it('formats while typing and detects brand + bank from the BIN', async () => {
    const user = userEvent.setup()
    render(<Form banks={NU} />)
    const number = screen.getByLabelText('Número do cartão')
    await user.type(number, '5162920000000000')
    expect(number).toHaveProperty('value', '5162 9200 0000 0000')
    expect(state()).toMatchObject({ brand: 'mastercard', bank: 'nubank' })
    expect(screen.getByRole('img').getAttribute('data-bank')).toBe('nubank')
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('Cartão Mastercard, Nubank final 0000')
  })

  it('wires autocomplete, inputMode, maxLength and labels', () => {
    render(<Form />)
    const number = screen.getByLabelText('Número do cartão') as HTMLInputElement
    expect(number.autocomplete).toBe('cc-number')
    expect(number.inputMode).toBe('numeric')
    expect(number.maxLength).toBe(23)
    expect((screen.getByLabelText('Validade') as HTMLInputElement).autocomplete).toBe('cc-exp')
    expect((screen.getByLabelText('Código de segurança') as HTMLInputElement).autocomplete).toBe('cc-csc')
  })

  it('shows errors only after blur, with aria-invalid and aria-describedby', async () => {
    const user = userEvent.setup()
    render(<Form />)
    const number = screen.getByLabelText('Número do cartão')
    await user.type(number, '4111111111111112')
    expect(number.getAttribute('aria-invalid')).toBeNull()
    await user.tab()
    expect(number.getAttribute('aria-invalid')).toBe('true')
    const error = document.getElementById(number.getAttribute('aria-describedby') ?? '')
    expect(error?.textContent).toBe('Número de cartão inválido')
  })

  it('flips on CVC focus and back on blur', async () => {
    const user = userEvent.setup()
    render(<Form />)
    const root = screen.getByRole('img')
    await user.click(screen.getByLabelText('Código de segurança'))
    expect(state().focused).toBe('cvc')
    expect(root.getAttribute('data-focused')).toBe('cvc')
    await user.click(screen.getByLabelText('Validade'))
    expect(root.getAttribute('data-focused')).toBe('expiry')
  })

  it('becomes valid with a full card', async () => {
    const user = userEvent.setup()
    render(<Form />)
    await user.type(screen.getByLabelText('Número do cartão'), '4111111111111111')
    await user.type(screen.getByLabelText('Nome impresso no cartão'), 'Maria Silva')
    await user.type(screen.getByLabelText('Validade'), '1239')
    await user.type(screen.getByLabelText('Código de segurança'), '123')
    expect(state().valid).toBe(true)
    expect(screen.getByRole('img').getAttribute('data-valid')).toBe('true')
  })

  it('combines user handlers and refs instead of replacing them', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    function WithHandlers() {
      const card = useCreditCard()
      return <input aria-label="n" {...card.getInputProps('number', { onChange: (e) => onChange(e.target.value), ref: userRef, placeholder: 'x' })} />
    }
    const userRef = { current: null as HTMLInputElement | null }
    render(<WithHandlers />)
    const input = screen.getByLabelText('n')
    expect(input.getAttribute('placeholder')).toBe('x')
    expect(userRef.current).toBe(input)
    await user.type(input, '41111')
    expect(onChange).toHaveBeenLastCalledWith('4111 1')
  })

  it('controlled mode reports normalized values', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    function Controlled() {
      const card = useCreditCard({ values: { number: '4111' }, onChange })
      return <input aria-label="n" {...card.getInputProps('number')} />
    }
    render(<Controlled />)
    await user.type(screen.getByLabelText('n'), '2')
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ number: '41112' }), expect.objectContaining({ brand: 'visa', isValid: false }))
  })

  it('keeps the caret in place when editing in the middle', async () => {
    const user = userEvent.setup()
    render(<Form />)
    const input = screen.getByLabelText('Número do cartão') as HTMLInputElement
    await user.type(input, '41111111')
    input.setSelectionRange(2, 2)
    await user.keyboard('9')
    expect(input.value).toBe('4191 1111 1')
    expect(input.selectionStart).toBe(3)
  })

  it('resolves banks asynchronously once per BIN, without flicker', async () => {
    const bank: BankConfig = defineBank({ slug: 'remote', name: 'Remote', colors: { primary: '#000', cardFrom: '#000', cardTo: '#111', ink: '#fff' } })
    const resolveBank = vi.fn(async () => bank)
    const user = userEvent.setup()
    render(<Form resolveBank={resolveBank} />)
    await user.type(screen.getByLabelText('Número do cartão'), '411111')
    expect(state().bank).toBe('remote')
    await user.type(screen.getByLabelText('Número do cartão'), '1')
    expect(state().bank).toBe('remote')
    expect(resolveBank).toHaveBeenCalledTimes(1)
  })

  it('translates with labels', () => {
    render(<Form labels={en} />)
    expect(screen.getByLabelText('Card number')).toBeTruthy()
  })
})

describe('CreditCard', () => {
  it('works standalone with props', () => {
    render(<CreditCard number="5162920000000000" name="Ana" expiry="12/29" banks={NU} maskMiddle />)
    const root = screen.getByRole('img')
    expect(root.getAttribute('data-bank')).toBe('nubank')
    expect(root.textContent).toContain('5162')
    expect(root.textContent).toContain('••••')
    expect(root.querySelector('img')?.getAttribute('src')).toMatch(/^data:image\/webp/)
  })

  it('never puts the CVC in the accessible name', () => {
    render(<CreditCard number="4111111111111111" cvc="987" focused="cvc" />)
    expect(screen.getByRole('img').getAttribute('aria-label')).not.toContain('987')
  })

  it('bankStyle="theme" ignores the bank; "logo-only" keeps theme colors', () => {
    const { rerender } = render(<CreditCard number="5162920000000000" banks={NU} bankStyle="theme" />)
    expect(screen.getByRole('img').getAttribute('data-bank')).toBeNull()
    rerender(<CreditCard number="5162920000000000" banks={NU} bankStyle="logo-only" theme="noite" />)
    const root = screen.getByRole('img')
    expect(root.getAttribute('data-bank')).toBe('nubank')
    expect(root.style.getPropertyValue('--rcc-card-from')).toBe('#1B1F3B')
  })

  it('unstyled drops library classes but keeps data attributes and custom classNames', () => {
    render(<CreditCard unstyled classNames={{ number: 'my-number' }} number="4111" />)
    const root = screen.getByRole('img')
    expect(root.className).toBe('')
    expect(root.getAttribute('data-brand')).toBe('visa')
    expect(root.querySelector('.my-number')).toBeTruthy()
    expect(root.querySelector('.rcc__number')).toBeNull()
  })

  it('fires onBrandChange, onBankChange and onFlip', async () => {
    const onBrandChange = vi.fn()
    const onBankChange = vi.fn()
    const onFlip = vi.fn()
    const { rerender } = render(<CreditCard number="" banks={NU} onBrandChange={onBrandChange} onBankChange={onBankChange} onFlip={onFlip} flipOn="manual" />)
    rerender(<CreditCard number="516292" banks={NU} onBrandChange={onBrandChange} onBankChange={onBankChange} onFlip={onFlip} flipOn="manual" flipped />)
    await act(async () => { await new Promise((r) => setTimeout(r, 50)) })
    fireEvent.transitionEnd(screen.getByRole('img').querySelector('[data-rcc-card]') as HTMLElement, { propertyName: 'transform' })
    expect(onBrandChange).toHaveBeenCalledWith('mastercard')
    expect(onBankChange).toHaveBeenCalledWith(expect.objectContaining({ slug: 'nubank' }))
    expect(onFlip).toHaveBeenCalledWith(true)
  })
})
