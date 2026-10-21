import type { Meta, StoryObj } from '@storybook/react-vite'
import { banks } from '../src/banks'
import { nubank } from '../src/banks/nubank'
import { CreditCard, themes, type Finish } from '../src/react'

const meta: Meta<typeof CreditCard> = {
  title: 'CreditCard',
  component: CreditCard,
  args: { number: '5162920000457013', name: 'Maria da Silva', expiry: '12/29', cvc: '123' },
}
export default meta
type Story = StoryObj<typeof CreditCard>

// Pretend every bank owns this BIN so each card renders with its colors (stories only).
const demoBanks = banks.map((b) => b.withBins([`9${banks.indexOf(b).toString().padStart(5, '0')}`]))
const binFor = (i: number) => `9${i.toString().padStart(5, '0')}0000007013`

export const Default: Story = { args: { banks: [nubank.withBins(['516292'])] } }

export const Empty: Story = { args: { number: '', name: '', expiry: '', cvc: '' } }

export const Back: Story = { args: { focused: 'cvc', banks: [nubank.withBins(['516292'])] } }

export const MaskMiddle: Story = { args: { maskMiddle: true, banks: [nubank.withBins(['516292'])] } }

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 } as const

export const AllBanks: Story = {
  render: () => (
    <div style={grid}>
      {banks.map((bank, i) => (
        <CreditCard key={bank.slug} number={binFor(i)} name="Maria da Silva" expiry="12/29" banks={demoBanks} />
      ))}
    </div>
  ),
}

export const Themes: Story = {
  render: () => (
    <div style={grid}>
      {(Object.keys(themes) as (keyof typeof themes)[]).map((t) => (
        <CreditCard key={t} theme={t} number="4111111111111111" name={t} expiry="12/29" />
      ))}
    </div>
  ),
}

export const Finishes: Story = {
  render: () => (
    <div style={grid}>
      {(['glossy', 'matte', 'metal', 'clear'] as Finish[]).map((f) => (
        <CreditCard key={f} finish={f} number="6362970000457013" name={f} expiry="12/29" theme="noite" />
      ))}
    </div>
  ),
}

export const BankStyles: Story = {
  render: () => (
    <div style={grid}>
      {(['auto', 'theme', 'logo-only'] as const).map((s) => (
        <CreditCard key={s} bankStyle={s} theme="ipanema" number="5162920000457013" name={s} expiry="12/29" banks={[nubank.withBins(['516292'])]} />
      ))}
    </div>
  ),
}

export const Brands: Story = {
  render: () => (
    <div style={grid}>
      {['4111111111111111', '5555555555554444', '6362970000457013', '6062825624254001', '6370950000000005', '378282246310005',
        '30569309025904', '3530111333300000', '6042012045809847', '6011111111111117'].map((n) => (
        <CreditCard key={n} number={n} name="Maria da Silva" expiry="12/29" theme="noite" />
      ))}
    </div>
  ),
}
