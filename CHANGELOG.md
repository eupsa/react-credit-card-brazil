# react-credit-card-brazil

## 0.1.0

Primeira versão.

- `/core`: detecção de Visa, Mastercard (2221–2720), Elo, Hipercard, Hiper, Amex, Diners, JCB, Cabal e Discover; máscaras; Luhn; validade; CVV por bandeira; CPF; parcelas com e sem juros; busca de banco pelo maior prefixo de BIN.
- `/banks`: 31 bancos brasileiros com cores pesquisadas nas fontes oficiais (contraste AA testado) e logos em WebP, importáveis um a um.
- `useCreditCard`: hook headless com prop getters que combinam handlers e refs; modos controlado e não controlado; `resolveBank` assíncrono com cache por BIN.
- `<CreditCard />`: 3D com flip no CVV, inclinação, giroscópio, acabamentos, temas, slots, `unstyled` e texto nítido em repouso.
- `<CardForm />` e `<Installments />` opcionais.
- `react-credit-card-brazil/bins`: base comunitária não oficial de BINs.
