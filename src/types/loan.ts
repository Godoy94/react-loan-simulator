/** Sistema de amortização: Tabela Price (parcelas fixas) ou SAC (amortização constante). */
export type AmortizationSystem = 'price' | 'sac'

export const SYSTEM_LABELS: Record<AmortizationSystem, string> = {
  price: 'Tabela Price',
  sac: 'SAC',
}

/** Parâmetros de um financiamento/empréstimo. A taxa é mensal em fração (0.02 = 2% a.m.). */
export interface LoanParams {
  amount: number
  monthlyRate: number
  term: number
  system: AmortizationSystem
}

/** Uma linha da tabela de amortização (valores em reais). */
export interface AmortizationRow {
  period: number
  /** Saldo devedor no início do período. */
  openingBalance: number
  installment: number
  interest: number
  amortization: number
  /** Saldo devedor ao final do período. */
  balance: number
}

export interface LoanResult {
  system: AmortizationSystem
  amount: number
  monthlyRate: number
  term: number
  /** Primeira parcela (na Price todas são iguais). */
  firstInstallment: number
  /** Última parcela. */
  lastInstallment: number
  totalPaid: number
  totalInterest: number
  /** Taxa efetiva anual equivalente à taxa mensal. */
  effectiveAnnualRate: number
  schedule: AmortizationRow[]
}
