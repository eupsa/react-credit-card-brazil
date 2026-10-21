// Builds data/bins.json ({ "<6-digit BIN>": "<slug>" }) from the community BIN list.
// Usage: node scripts/gerar-bins.mjs <bin-list-data.csv>
// Source: https://github.com/venelinkochev/bin-list-data (CC-BY-4.0). NOT an official IIN register.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { BANCOS } from './bancos.mjs'

const csvPath = process.argv[2]
if (!csvPath) throw new Error('usage: node scripts/gerar-bins.mjs <bin-list-data.csv>')

// Issuer name in the CSV -> slug. First match wins.
const PATTERNS = [
  ['nubank', /^NU (PAGAMENTOS|FINANCEIRA)|NUBANK/],
  ['itau', /\bITAU/],
  ['bradesco', /BRADESC/],
  ['banco-do-brasil', /^BANCO DO BRASIL/],
  ['caixa', /CAIXA ECONOMICA/],
  ['santander', /SANTANDER/],
  ['c6', /\bC6\b/],
  ['inter', /^BANCO INTER\b/],
  ['btg', /\bBTG\b/],
  ['original', /^BANCO ORIGINAL/],
  ['pan', /^BANCO PAN\b/],
  ['safra', /SAFRA/],
  ['sicoob', /SICOOB/],
  ['sicredi', /SICREDI/],
  ['brb', /BANCO DE BRASILIA/],
  ['bnb', /BANCO DO NORDESTE/],
  ['banrisul', /RIO GRANDE DO SUL|BANRISUL/],
  ['digio', /DIGIO/],
  ['mercantil', /MERCANTIL DO BRASIL/],
  ['agibank', /AGIBANK|AGIPLAN/],
  ['will-bank', /^WILL /],
  ['picpay', /PICPAY/],
  ['pagbank', /PAGSEGURO|PAGBANK/],
  ['mercado-pago', /MERCADO ?PAGO/],
  ['neon', /^NEON /],
  ['porto-bank', /PORTOSEG|PORTO SEGURO/],
  ['xp', /^(BANCO )?XP\b/],
  ['credicard', /CREDICARD/],
  ['carrefour', /\bCSF\b|CARREFOUR/],
]
const known = new Set(BANCOS.map((b) => b.slug))
for (const [slug] of PATTERNS) if (!known.has(slug)) throw new Error(`unknown slug ${slug}`)

/** Splits one CSV line, honoring double quotes. */
const splitCsv = (line) => [...line.matchAll(/("([^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"'))

const lines = readFileSync(csvPath, 'utf8').split(/\r?\n/)
const header = splitCsv(lines[0])
const col = (name) => header.indexOf(name)
const [BIN, ISSUER, COUNTRY] = [col('BIN'), col('Issuer'), col('isoCode2')]

const bins = {}
for (const line of lines.slice(1)) {
  const f = splitCsv(line)
  if (f[COUNTRY] !== 'BR' || !/^\d{6}$/.test(f[BIN] ?? '')) continue
  const slug = PATTERNS.find(([, re]) => re.test((f[ISSUER] ?? '').toUpperCase()))?.[0]
  if (slug && !bins[f[BIN]]) bins[f[BIN]] = slug
}

const sorted = Object.fromEntries(Object.entries(bins).sort(([a], [b]) => a.localeCompare(b)))
mkdirSync('data', { recursive: true })
writeFileSync('data/bins.json', `${JSON.stringify(sorted)}\n`)
const count = {}
for (const s of Object.values(sorted)) count[s] = (count[s] ?? 0) + 1
console.log(Object.keys(sorted).length, 'BINs', count)
