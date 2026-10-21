export interface Labels {
  number: string
  name: string
  expiry: string
  cvc: string
  cpf: string
  namePlaceholder: string
  expiryCaption: string
  /** Screen-reader summary of the card, e.g. "Cartão Elo, Nubank, final 7013" */
  cardSummary: (parts: { brand?: string; bank?: string; last4?: string }) => string
  errors: {
    required: string
    number: string
    name: string
    expiry: string
    cvc: string
    cpf: string
  }
}

export const ptBR: Labels = {
  number: 'Número do cartão',
  name: 'Nome impresso no cartão',
  expiry: 'Validade',
  cvc: 'Código de segurança',
  cpf: 'CPF do titular',
  namePlaceholder: 'NOME NO CARTÃO',
  expiryCaption: 'VALIDADE',
  cardSummary: ({ brand, bank, last4 }) =>
    ['Cartão', [brand, bank].filter(Boolean).join(', '), last4 && `final ${last4}`].filter(Boolean).join(' ').replace(/ ,/g, ','),
  errors: {
    required: 'Campo obrigatório',
    number: 'Número de cartão inválido',
    name: 'Digite o nome como está no cartão',
    expiry: 'Validade inválida ou vencida',
    cvc: 'Código de segurança inválido',
    cpf: 'CPF inválido',
  },
}

export const en: Labels = {
  number: 'Card number',
  name: 'Name on card',
  expiry: 'Expiration date',
  cvc: 'Security code',
  cpf: 'Cardholder CPF',
  namePlaceholder: 'CARDHOLDER NAME',
  expiryCaption: 'VALID THRU',
  cardSummary: ({ brand, bank, last4 }) =>
    [[brand, bank].filter(Boolean).join(', '), 'card', last4 && `ending in ${last4}`].filter(Boolean).join(' '),
  errors: {
    required: 'Required',
    number: 'Invalid card number',
    name: 'Enter the name as shown on the card',
    expiry: 'Invalid or expired date',
    cvc: 'Invalid security code',
    cpf: 'Invalid CPF',
  },
}
