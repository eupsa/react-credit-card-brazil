# react-credit-card-brazil

[![npm](https://img.shields.io/npm/v/react-credit-card-brazil)](https://www.npmjs.com/package/react-credit-card-brazil)
[![CI](https://github.com/eupsa/react-credit-card-brazil/actions/workflows/ci.yml/badge.svg)](https://github.com/eupsa/react-credit-card-brazil/actions/workflows/ci.yml)
[![gzip](https://img.shields.io/badge/gzip-%3C12%20kB-brightgreen)](#tamanho)
[![license](https://img.shields.io/npm/l/react-credit-card-brazil)](LICENSE)

Cartão de crédito 3D para React, feito para o Brasil. Detecta a bandeira (Elo, Hipercard, Hiper, Cabal, Visa, Mastercard…) e o banco pela BIN e troca logo e cores do cartão: Nubank, Itaú, Bradesco, Inter, C6 e mais 26 bancos.

**[Demo (Storybook)](https://eupsa.github.io/react-credit-card-brazil/)** · [English](#english)

- **Headless**: use seus próprios inputs (HTML, shadcn/ui, MUI, Chakra, react-hook-form, Formik). A lib nunca obriga a usar o formulário dela.
- **Lógica sem React** em `/core`: bandeiras, máscaras, Luhn, validade, CPF, parcelas.
- **Visual nítido**: parado, o cartão não tem névoa nem transformação 3D; o brilho só aparece ao inclinar.
- **Leve**: React + core abaixo de 12 kB gzip. Logos de banco ficam fora do bundle até você importar.
- TypeScript estrito, React 18 e 19, pronto para Next.js App Router (`"use client"`).

## Instalação

```bash
npm install react-credit-card-brazil
```

```ts
import 'react-credit-card-brazil/styles.css'
```

## Uso rápido

```tsx
import { CreditCard, useCreditCard } from 'react-credit-card-brazil'
import { nubank } from 'react-credit-card-brazil/banks/nubank'
import { itau } from 'react-credit-card-brazil/banks/itau'

// Fora do componente: a lista precisa ser estável.
const banks = [nubank.withBins(['516292']), itau.withBins(['400217'])]

export function Checkout() {
  const card = useCreditCard({ banks })
  return (
    <form>
      <CreditCard {...card.cardProps} />
      <label {...card.getLabelProps('number')} />
      <input {...card.getInputProps('number')} />
      {card.errors.number && <p {...card.getErrorProps('number')} />}
      {/* name, expiry, cvc: mesmo padrão */}
    </form>
  )
}
```

## Hook headless: `useCreditCard`

```ts
const card = useCreditCard({
  banks,          // opcional: bancos com BINs
  resolveBank,    // opcional: (bin) => Promise<BankConfig | null>
  defaultValues,  // modo não controlado
  values, onChange, // modo controlado
  fields,         // campos validados (padrão: number, name, expiry, cvc; adicione 'cpf')
  labels,         // ptBR (padrão) ou en
})
```

`getInputProps(campo, props?)` devolve `value`, `onChange`, `onFocus`, `onBlur`, `name`, `id`, `inputMode`, `autoComplete` (`cc-number`, `cc-name`, `cc-exp`, `cc-csc`), `maxLength`, `aria-invalid`, `aria-describedby` e `ref`. Passe seus próprios props no segundo argumento: valores simples substituem os da lib, e `onChange`/`onFocus`/`onBlur`/`ref` são **combinados**, então nada se perde.

O hook também expõe `values` (só dígitos), `formatted`, `brand`, `bank`, `errors` (só de campos já tocados), `isValid`, `focused`, `setFocused`, `setValue`, `touchAll`, `reset`, `getLabelProps`, `getErrorProps` e `cardProps`.

### Sem hook

```tsx
<CreditCard number="4111111111111111" name="MARIA" expiry="12/29" cvc="123" focused="cvc" banks={banks} />
```

## Integrações

Todas estão no [Storybook](https://eupsa.github.io/react-credit-card-brazil/) e têm teste automatizado.

**react-hook-form (`register`)**: o RHF recebe o valor já formatado.

```tsx
const { register } = useForm()
<input {...card.getInputProps('number', register('number'))} />
```

**react-hook-form (`Controller`)**

```tsx
<Controller name="number" control={control}
  render={({ field }) => <input {...card.getInputProps('number', field)} />} />
```

**Formik**

```tsx
<Field name="number">{({ field }) => <input {...card.getInputProps('number', field)} />}</Field>
```

**shadcn/ui**

```tsx
<Label {...card.getLabelProps('number')} />
<Input {...card.getInputProps('number')} />
```

**MUI**: o `TextField` coloca props desconhecidos no wrapper, então os atributos do input vão em `slotProps.htmlInput`:

```tsx
const { ref, id, name, value, onChange, onFocus, onBlur, ...htmlInput } = card.getInputProps('number')
<TextField {...{ id, name, value, onChange, onFocus, onBlur }} inputRef={ref}
  label="Número do cartão" error={!!card.errors.number} helperText={card.errors.number}
  slotProps={{ htmlInput }} />
```

**Quando a lib de formulário controla o input e você não consegue espalhar os props**: ligue só o foco ao flip com `onFocus={() => card.setFocused('cvc')}` e `onBlur={() => card.setFocused(null)}`, e repasse o valor com `card.setValue('cvc', valor)`.

## Bancos

31 bancos com cores pesquisadas nos sites e manuais oficiais (a fonte de cada cor está no topo de `src/banks/<slug>.ts`) e contraste AA testado:

Nubank, Itaú, Bradesco, Banco do Brasil, Caixa, Santander, Inter, C6 Bank, BTG Pactual, XP, PicPay, Mercado Pago, PagBank, Neon, Next, Original, Pan, Will Bank, Digio, Safra, Sicredi, Sicoob, Banrisul, BRB, Banco do Nordeste, Agibank, Mercantil, Porto Bank, Credicard, Banco Carrefour, iti.

```ts
import { nubank } from 'react-credit-card-brazil/banks/nubank' // só o Nubank entra no bundle
import { banks } from 'react-credit-card-brazil/banks'         // todos (≈150 kB de logos)
```

Credicard e Banco Carrefour não têm logo boa disponível; o cartão mostra o nome.

## Como informar BINs

Não existe base oficial pública de BIN por banco, então os bancos vêm **sem BINs**. Três jeitos de informar (prefixos de 4 a 8 dígitos; o mais longo vence):

```ts
// 1. Estático
const banks = [nubank.withBins(['516292', '550209'])]

// 2. JSON { "<prefixo>": "<slug>" }
import { loadBins } from 'react-credit-card-brazil'
const banks = loadBins(meuJson, [nubank, itau])

// 3. Assíncrono: consulta sua API a partir de 6 dígitos, com cache por BIN
useCreditCard({ resolveBank: async (bin) => (await fetch(`/api/bin/${bin}`)).json() })
```

Existe uma base comunitária **não oficial** com ~3.000 BINs em `react-credit-card-brazil/bins` (fonte: [bin-list-data](https://github.com/venelinkochev/bin-list-data), CC-BY-4.0). Confira antes de usar em produção:

```ts
import bins from 'react-credit-card-brazil/bins'
const banks = loadBins(bins, allBanks)
```

## Personalização

| Prop | Valores |
|---|---|
| `theme` | `'ipanema'` (padrão), `'tropical'`, `'cerrado'`, `'noite'` ou `createTheme({...})` |
| `bankStyle` | `'auto'` (cores do banco), `'theme'` (ignora o banco), `'logo-only'` (tema + logo do banco) |
| `finish` | `'glossy'`, `'matte'`, `'metal'`, `'clear'` |
| `flipOn` | `'cvc-focus'` (padrão), `'click'`, `'manual'` (use `flipped`) |
| `maxTilt` | graus de inclinação no hover (padrão 10; `0` desliga o 3D) |
| `gyro` | inclina com o giroscópio do celular (no iOS chame `requestGyroPermission()` num clique antes) |
| `maskMiddle` | mostra só os 4 primeiros e 4 últimos dígitos |
| `size` | largura máxima; sem ela o cartão ocupa o container até 360px |
| `labels` | `ptBR` (padrão) ou `en`, ou seu próprio objeto |
| `classNames` | classe por parte: `root`, `front`, `back`, `chip`, `number`, `name`, `expiry`, `brand`, `bankLogo`, `cvc` |
| `renderBankLogo`, `renderBrandLogo`, `renderChip`, `renderBack` | slots para trocar partes |
| `unstyled` | remove as classes da lib; ficam a estrutura e os `data-*` |
| `onBrandChange`, `onBankChange`, `onFlip` | eventos |

Atributos no root para estilizar estados: `data-brand`, `data-bank`, `data-flipped`, `data-focused`, `data-valid`, `data-finish`.

Variáveis CSS: `--rcc-width`, `--rcc-radius`, `--rcc-card-from`, `--rcc-card-to`, `--rcc-ink`, `--rcc-accent`, `--rcc-font`, `--rcc-shadow`.

As bandeiras aparecem como texto. Os logos oficiais das bandeiras são marcas registradas e não vêm na lib; use `renderBrandLogo` com seus SVGs licenciados.

### Componentes extras (opcionais)

```tsx
<CardForm amount={299.9} showCpf installments={{ max: 10, rate: 0.0199, freeUpTo: 3 }} onSubmit={tokenizar} />
<Installments amount={1000} max={12} value={n} onChange={setN} />
```

`<CardForm />` é só um atalho em cima do hook.

## Acessibilidade

O cartão é decorativo: `role="img"` com um resumo como "Cartão Mastercard, Nubank final 7013". O CVV nunca entra no texto lido. Os inputs vêm com label associável, `aria-invalid` e `aria-describedby` apontando para a mensagem de erro. Com `prefers-reduced-motion`, não há inclinação e o flip é instantâneo.

## Segurança

A lib **nunca guarda, envia ou registra** dados do cartão: tudo fica no estado do React, e o lint proíbe `console`. Para cobrar, envie os dados ao **tokenizador do seu gateway** (Pagar.me, Stripe, Mercado Pago, Adyen…) direto do navegador e mande só o token ao seu servidor. Assim você fica fora do escopo mais pesado do PCI DSS.

## Tamanho

| Import | gzip |
|---|---|
| React + core, sem logos | < 12 kB (checado no CI com size-limit) |
| `/core` | < 5 kB |
| um banco (`/banks/nubank`) | < 3 kB |

## Desenvolvimento

```bash
npm install
npm test            # vitest
npm run storybook   # http://localhost:6006
npm run build
npm run gerar:bancos              # regenera src/banks a partir de scripts/bancos.mjs + assets/banks
npm run gerar:bins -- arquivo.csv # regenera data/bins.json
```

Versões com [Changesets](https://github.com/changesets/changesets): `npx changeset` em cada PR.

## Marcas e créditos

Logos e cores pertencem aos respectivos bancos e bandeiras. Esta lib não é afiliada, patrocinada nem endossada por nenhum deles; os nomes servem só para identificar o emissor. [Logos provided by Logo.dev](https://logo.dev). Dados de BIN de [venelinkochev/bin-list-data](https://github.com/venelinkochev/bin-list-data) (CC-BY-4.0). Faixas de Elo e Hiper baseadas em [braintree/credit-card-type](https://github.com/braintree/credit-card-type) (MIT).

Código sob licença MIT.

---

## English

3D credit card for React, built for Brazil. Detects the card brand (Elo, Hipercard, Hiper, Cabal, Visa, Mastercard…) and the issuing bank from the BIN, then switches the card's logo and colors.

- **Headless**: bring your own inputs (plain HTML, shadcn/ui, MUI, react-hook-form, Formik).
- **Framework-free logic** in `/core`: brand detection, masks, Luhn, expiry, CPF, installments.
- **Crisp**: no haze or 3D transform at rest; sheen appears only while tilting.
- **Small**: React + core under 12 kB gzip. Bank logos stay out of your bundle until you import them.

```bash
npm install react-credit-card-brazil
```

```tsx
import 'react-credit-card-brazil/styles.css'
import { CreditCard, en, useCreditCard } from 'react-credit-card-brazil'
import { nubank } from 'react-credit-card-brazil/banks/nubank'

const banks = [nubank.withBins(['516292'])]

function Checkout() {
  const card = useCreditCard({ banks, labels: en })
  return (
    <>
      <CreditCard {...card.cardProps} labels={en} />
      <label {...card.getLabelProps('number')} />
      <input {...card.getInputProps('number')} />
    </>
  )
}
```

`getInputProps(field, yourProps?)` merges your handlers and ref with the library's, so it works with any input component. Banks ship **without BINs** (there is no official public source); add them with `bank.withBins([...])`, `loadBins(json, banks)` or an async `resolveBank(bin)`, which is cached per BIN and called from 6 digits on. Longest prefix wins.

**Security**: the library never stores, sends or logs card data. Send card data to your payment gateway's tokenizer and only pass the token to your server (PCI DSS).

**Trademarks**: logos and colors belong to their banks and card networks; this project is not affiliated with them. [Logos provided by Logo.dev](https://logo.dev).

See the sections above (in Portuguese) for every option; the code samples are the same.
