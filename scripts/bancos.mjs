// Source data for src/banks/*.ts. Colors researched on 2026-10-20; `fonte` says where each came from.
// "CSS do site" = colors the official site actually renders (computed styles); "logo" = sampled from the official logo.
// `ink` is picked for AA contrast (4.5:1) against both gradient ends; tests/banks.test.ts enforces it.

/** @type {Array<{ slug: string, name: string, shortName?: string, fonte: string, colors: import('../src/banks/types').BankColors }>} */
export const BANCOS = [
  {
    slug: 'nubank', name: 'Nubank', shortName: 'Nu',
    fonte: 'logo oficial #820AD1; CSS de nubank.com.br (#5D0599)',
    colors: { primary: '#820AD1', secondary: '#5D0599', cardFrom: '#820AD1', cardTo: '#5D0599', ink: '#FFFFFF', accent: '#CBA5FD' },
  },
  {
    slug: 'itau', name: 'Itaú',
    fonte: 'CSS de itau.com.br (#FF6200, #000066); #EC7000 laranja clássico do logo',
    colors: { primary: '#FF6200', secondary: '#000066', cardFrom: '#FF6200', cardTo: '#EC7000', ink: '#000066', accent: '#000066' },
  },
  {
    slug: 'bradesco', name: 'Bradesco',
    fonte: 'Guia de Comunicação Visual Bradesco (banco.bradesco/marca): Vermelho Bradesco #CC092F',
    colors: { primary: '#CC092F', cardFrom: '#CC092F', cardTo: '#8A0620', ink: '#FFFFFF' },
  },
  {
    slug: 'banco-do-brasil', name: 'Banco do Brasil', shortName: 'BB',
    fonte: 'CSS de bb.com.br (#FCFC30, #465EFF)',
    colors: { primary: '#FCFC30', secondary: '#465EFF', cardFrom: '#FCFC30', cardTo: '#F2D600', ink: '#0D1B5C', accent: '#465EFF' },
  },
  {
    slug: 'caixa', name: 'Caixa', shortName: 'CAIXA',
    fonte: 'CSS de caixa.gov.br (#005CA9); laranja do logo oficial',
    colors: { primary: '#005CA9', secondary: '#F39200', cardFrom: '#005CA9', cardTo: '#003A6C', ink: '#FFFFFF', accent: '#F39200' },
  },
  {
    slug: 'santander', name: 'Santander',
    fonte: 'Guia de Marca Santander 2020 (santander.com): Red PMS 485 C #EC0000',
    colors: { primary: '#EC0000', cardFrom: '#EC0000', cardTo: '#A30000', ink: '#FFFFFF' },
  },
  {
    slug: 'inter', name: 'Inter',
    fonte: 'inter.co: theme-color #EA7100; CSS (#FF7A00, #161616)',
    colors: { primary: '#EA7100', secondary: '#FF7A00', cardFrom: '#FF7A00', cardTo: '#EA7100', ink: '#161616', accent: '#161616' },
  },
  {
    slug: 'c6', name: 'C6 Bank', shortName: 'C6',
    fonte: 'c6bank.com.br/carbon-brand-space/cores (paleta Black e Marble; CSS #000000, #242424, #F2F2F2)',
    colors: { primary: '#000000', secondary: '#F2F2F2', cardFrom: '#242424', cardTo: '#000000', ink: '#F2F2F2' },
  },
  {
    slug: 'btg', name: 'BTG Pactual', shortName: 'BTG',
    fonte: 'CSS de btgpactual.com (#05132A, #195AB4)',
    colors: { primary: '#05132A', secondary: '#195AB4', cardFrom: '#195AB4', cardTo: '#05132A', ink: '#FFFFFF' },
  },
  {
    slug: 'xp', name: 'XP',
    fonte: 'CSS de xpi.com.br (#000000, #1F1F1F, #FBC105)',
    colors: { primary: '#000000', secondary: '#FBC105', cardFrom: '#1F1F1F', cardTo: '#000000', ink: '#FFFFFF', accent: '#FBC105' },
  },
  {
    slug: 'picpay', name: 'PicPay',
    fonte: 'picpay.com: theme-color #21C25E',
    colors: { primary: '#21C25E', cardFrom: '#21C25E', cardTo: '#1AA34E', ink: '#062B14' },
  },
  {
    slug: 'mercado-pago', name: 'Mercado Pago',
    fonte: 'logo oficial #00B1EA; CSS de mercadopago.com.br (#FFE600)',
    colors: { primary: '#00B1EA', secondary: '#FFE600', cardFrom: '#00B1EA', cardTo: '#0096D6', ink: '#0B1F4D', accent: '#FFE600' },
  },
  {
    slug: 'pagbank', name: 'PagBank',
    fonte: 'CSS de pagbank.com.br (#1BB99A, #F5DE3E)',
    colors: { primary: '#1BB99A', secondary: '#F5DE3E', cardFrom: '#1BB99A', cardTo: '#169C82', ink: '#021C17', accent: '#F5DE3E' },
  },
  {
    slug: 'neon', name: 'Neon',
    fonte: 'CSS de neon.com.br (#0078D9, #0062B2); ciano do logo oficial #02E5F5',
    colors: { primary: '#0078D9', secondary: '#02E5F5', cardFrom: '#0062B2', cardTo: '#003F75', ink: '#FFFFFF', accent: '#02E5F5' },
  },
  {
    slug: 'next', name: 'Next',
    fonte: 'next.me: theme-color e manifest #00FF5F; CSS #1D3B3B',
    colors: { primary: '#00FF5F', secondary: '#1D3B3B', cardFrom: '#1D3B3B', cardTo: '#0F2222', ink: '#00FF5F', accent: '#00FF5F' },
  },
  {
    slug: 'original', name: 'Banco Original', shortName: 'Original',
    fonte: 'CSS de original.com.br (#00A857, #01874D)',
    colors: { primary: '#00A857', secondary: '#01874D', cardFrom: '#01874D', cardTo: '#014D2C', ink: '#FFFFFF', accent: '#00A857' },
  },
  {
    slug: 'pan', name: 'Banco Pan', shortName: 'Pan',
    fonte: 'CSS de bancopan.com.br (#07B2FD, #0B3A57, #0D1317)',
    colors: { primary: '#07B2FD', secondary: '#0D1317', cardFrom: '#0B3A57', cardTo: '#0D1317', ink: '#FFFFFF', accent: '#07B2FD' },
  },
  {
    slug: 'will-bank', name: 'Will Bank', shortName: 'will',
    fonte: 'CSS de willbank.com.br (#FFD900, #000000)',
    colors: { primary: '#FFD900', secondary: '#000000', cardFrom: '#FFD900', cardTo: '#F5C400', ink: '#000000' },
  },
  {
    slug: 'digio', name: 'Digio',
    fonte: 'CSS de digio.com.br (#1C2048, #212E55, #3FECE2)',
    colors: { primary: '#1C2048', secondary: '#3FECE2', cardFrom: '#212E55', cardTo: '#1C2048', ink: '#FFFFFF', accent: '#3FECE2' },
  },
  {
    slug: 'safra', name: 'Safra',
    fonte: 'safra.com.br: theme-color #1E2044; CSS #000030',
    colors: { primary: '#1E2044', cardFrom: '#1E2044', cardTo: '#000030', ink: '#FFFFFF' },
  },
  {
    slug: 'sicredi', name: 'Sicredi',
    fonte: 'CSS de sicredi.com.br (#33820D, #26610A)',
    colors: { primary: '#33820D', secondary: '#26610A', cardFrom: '#33820D', cardTo: '#26610A', ink: '#FFFFFF' },
  },
  {
    slug: 'sicoob', name: 'Sicoob',
    fonte: 'CSS de sicoob.com.br (#003641, #003D43, #00AE9D)',
    colors: { primary: '#003641', secondary: '#00AE9D', cardFrom: '#003D43', cardTo: '#003641', ink: '#FFFFFF', accent: '#00AE9D' },
  },
  {
    slug: 'banrisul', name: 'Banrisul',
    fonte: 'CSS de banrisul.com.br (#000050, #0B45E4)',
    colors: { primary: '#000050', secondary: '#0B45E4', cardFrom: '#0B45E4', cardTo: '#000050', ink: '#FFFFFF' },
  },
  {
    slug: 'brb', name: 'BRB',
    fonte: 'CSS de novo.brb.com.br (#0056B3, #0E76E0); azul do logo oficial #003070',
    colors: { primary: '#0E76E0', secondary: '#003070', cardFrom: '#0056B3', cardTo: '#003070', ink: '#FFFFFF' },
  },
  {
    slug: 'bnb', name: 'Banco do Nordeste', shortName: 'BNB',
    fonte: 'bnb.gov.br: theme-color #A6193C',
    colors: { primary: '#A6193C', cardFrom: '#A6193C', cardTo: '#6E0F27', ink: '#FFFFFF' },
  },
  {
    slug: 'agibank', name: 'Agibank',
    fonte: 'CSS de agibank.com.br (#0033B0, #000F44, #77DF40)',
    colors: { primary: '#0033B0', secondary: '#77DF40', cardFrom: '#0033B0', cardTo: '#000F44', ink: '#FFFFFF', accent: '#77DF40' },
  },
  {
    slug: 'mercantil', name: 'Banco Mercantil', shortName: 'Mercantil',
    fonte: 'logo oficial #1626FF (site bancomercantil.com.br fora do ar na pesquisa)',
    colors: { primary: '#1626FF', cardFrom: '#1626FF', cardTo: '#0A1499', ink: '#FFFFFF' },
  },
  {
    slug: 'porto-bank', name: 'Porto Bank', shortName: 'Porto',
    fonte: 'CSS de portoseguro.com.br (#0046C0)',
    colors: { primary: '#0046C0', cardFrom: '#0046C0', cardTo: '#002A75', ink: '#FFFFFF' },
  },
  {
    slug: 'credicard', name: 'Credicard',
    fonte: 'CSS de credicard.com.br (#004A8D, #007AB7, #003767)',
    colors: { primary: '#004A8D', secondary: '#007AB7', cardFrom: '#007AB7', cardTo: '#003767', ink: '#FFFFFF' },
  },
  {
    slug: 'carrefour', name: 'Banco Carrefour', shortName: 'Carrefour',
    fonte: 'CSS de carrefour.com.br/cartao-carrefour (#02296D, #1E5BC6)',
    colors: { primary: '#02296D', secondary: '#1E5BC6', cardFrom: '#1E5BC6', cardTo: '#02296D', ink: '#FFFFFF' },
  },
  {
    slug: 'iti', name: 'iti',
    fonte: 'gradiente do logo oficial (#FB3783 → #EA6F08); iti.itau redireciona para itau.com.br',
    colors: { primary: '#FB3783', secondary: '#EA6F08', cardFrom: '#FB3783', cardTo: '#EA6F08', ink: '#2B0A14' },
  },
]
