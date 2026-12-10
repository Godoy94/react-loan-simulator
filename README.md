# Simulador de Empréstimos e Renegociação de Dívidas

Aplicação web em **React + TypeScript** para simular empréstimos pelos sistemas **Tabela Price** e **SAC**, comparar os dois sistemas e avaliar propostas de **renegociação de dívidas** com desconto sobre o saldo devedor. Interface em português (pt-BR), com formatação em reais e layout responsivo.

![Tela do simulador](docs/screenshot.png)

## Funcionalidades

- **Simulador de empréstimo**: formulário com valor, taxa de juros mensal, prazo (em meses) e sistema de amortização (Price ou SAC).
- **Resultados**: valor da parcela (fixa na Price; primeira e última no SAC), total pago, total de juros e taxa efetiva anual.
- **Tabela de amortização completa**: saldo inicial, prestação, juros, amortização e saldo devedor de cada mês, com opção de expandir e **exportar em CSV**.
- **Gráfico do saldo devedor** ao longo do tempo.
- **Comparação Price x SAC**: cards lado a lado, economia de juros, gráfico com as duas curvas de saldo e tabela de parcelas mês a mês.
- **Renegociar dívida**: compara a dívida atual (saldo devedor, juros e parcelas restantes) com uma proposta de renegociação (desconto sobre o saldo, nova taxa e novo prazo), mostrando o desconto em reais, o saldo renegociado, a economia total, a diferença na primeira parcela e um gráfico comparativo.
- **Validação de formulários** com mensagens de erro acessíveis (pt-BR) e leitura de números no padrão brasileiro (`50.000,00`).
- **Cálculos em centavos** para evitar erros de arredondamento de ponto flutuante; a última parcela é ajustada para zerar o saldo devedor.

## Fórmulas

| Sistema | Parcela |
| --- | --- |
| Tabela Price | `PMT = PV · i / (1 − (1 + i)^−n)` (parcelas fixas) |
| SAC | `Amortização = PV / n`; `Parcela_k = Amortização + Saldo_(k−1) · i` (parcelas decrescentes) |
| Taxa efetiva anual | `(1 + i_mensal)^12 − 1` |

Onde `PV` é o valor financiado, `i` a taxa de juros mensal e `n` o prazo em meses.

## Stack

- [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/) (navegação entre as páginas)
- [Recharts](https://recharts.org/) (gráficos)
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) (testes)
- [ESLint](https://eslint.org/)
- GitHub Actions (CI)

## Estrutura de pastas

```
src/
├── components/        # Componentes de UI (formulários, cards, tabelas, gráficos, layout)
│   ├── AmortizationTable.tsx
│   ├── BalanceChart.tsx
│   ├── Layout.tsx
│   ├── LoanForm.tsx
│   ├── RenegotiationChart.tsx
│   ├── RenegotiationForm.tsx
│   ├── ResultsSummary.tsx
│   ├── StatCard.tsx
│   ├── SystemSelector.tsx
│   └── TextField.tsx
├── pages/             # Páginas: Simulador, Price x SAC, Renegociar dívida
│   ├── SimulatorPage.tsx
│   ├── ComparisonPage.tsx
│   └── RenegotiationPage.tsx
├── types/             # Tipos do domínio (empréstimo, tabela de amortização)
├── utils/             # Funções puras: cálculos, renegociação, formatação, validação, CSV
│   ├── loan.ts
│   ├── renegotiation.ts
│   ├── format.ts
│   ├── validation.ts
│   ├── money.ts
│   └── csv.ts
├── test/              # Setup do Vitest e helpers de renderização
├── App.tsx            # Rotas
└── main.tsx
```

## Como rodar

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm test           # testes unitários e de componentes (Vitest)
npm run lint       # ESLint
npm run build      # build de produção
npm run preview    # serve o build de produção
```

Não é necessária nenhuma chave de API: todos os cálculos são feitos localmente no navegador.

## Renegociação

![Tela de renegociação de dívida](docs/screenshot-renegociacao.png)

## Autor

Desenvolvido por [Gustavo Godoy](https://github.com/Godoy94).
