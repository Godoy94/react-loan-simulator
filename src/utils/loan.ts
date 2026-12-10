import type { AmortizationRow, AmortizationSystem, LoanParams, LoanResult } from '../types/loan'
import { fromCents, toCents } from './money'

export const LIMITS = {
  minAmount: 0.01,
  maxAmount: 1_000_000_000,
  minRate: 0,
  maxRate: 1, // 100% a.m.
  minTerm: 1,
  maxTerm: 600,
} as const

function assertLoanParams({ amount, monthlyRate, term }: LoanParams): void {
  if (!Number.isFinite(amount) || amount < LIMITS.minAmount || amount > LIMITS.maxAmount) {
    throw new RangeError('Valor financiado inválido')
  }
  if (!Number.isFinite(monthlyRate) || monthlyRate < LIMITS.minRate || monthlyRate > LIMITS.maxRate) {
    throw new RangeError('Taxa de juros inválida')
  }
  if (!Number.isInteger(term) || term < LIMITS.minTerm || term > LIMITS.maxTerm) {
    throw new RangeError('Prazo inválido')
  }
}

/**
 * Parcela fixa da Tabela Price (Sistema Francês):
 * PMT = PV * i / (1 - (1 + i)^-n). Com i = 0, PMT = PV / n.
 */
export function priceInstallment(amount: number, monthlyRate: number, term: number): number {
  if (monthlyRate === 0) return amount / term
  return (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -term))
}

/** Taxa efetiva anual equivalente: (1 + i_mensal)^12 - 1. */
export function effectiveAnnualRate(monthlyRate: number): number {
  return Math.pow(1 + monthlyRate, 12) - 1
}

/** Taxa mensal equivalente a uma taxa efetiva anual. */
export function monthlyRateFromAnnual(annualRate: number): number {
  return Math.pow(1 + annualRate, 1 / 12) - 1
}

function buildPriceSchedule(amountCents: number, rate: number, term: number): AmortizationRow[] {
  const rows: AmortizationRow[] = []
  const installmentCents = Math.round(priceInstallment(amountCents, rate, term))
  let balance = amountCents

  for (let period = 1; period <= term; period++) {
    const openingBalance = balance
    const interest = Math.round(openingBalance * rate)
    let amortization = installmentCents - interest
    let installment = installmentCents

    // No último período (ou se o arredondamento zeraria o saldo antes), quitamos o saldo.
    if (period === term || amortization >= openingBalance) {
      amortization = openingBalance
      installment = amortization + interest
    }

    balance = openingBalance - amortization
    rows.push({
      period,
      openingBalance: fromCents(openingBalance),
      installment: fromCents(installment),
      interest: fromCents(interest),
      amortization: fromCents(amortization),
      balance: fromCents(balance),
    })
  }
  return rows
}

function buildSacSchedule(amountCents: number, rate: number, term: number): AmortizationRow[] {
  const rows: AmortizationRow[] = []
  const baseAmortization = Math.round(amountCents / term)
  let balance = amountCents

  for (let period = 1; period <= term; period++) {
    const openingBalance = balance
    const interest = Math.round(openingBalance * rate)
    const amortization =
      period === term ? openingBalance : Math.min(baseAmortization, openingBalance)
    balance = openingBalance - amortization

    rows.push({
      period,
      openingBalance: fromCents(openingBalance),
      installment: fromCents(amortization + interest),
      interest: fromCents(interest),
      amortization: fromCents(amortization),
      balance: fromCents(balance),
    })
  }
  return rows
}

/** Gera a tabela de amortização completa para o sistema escolhido. */
export function buildSchedule(params: LoanParams): AmortizationRow[] {
  assertLoanParams(params)
  const amountCents = toCents(params.amount)
  return params.system === 'price'
    ? buildPriceSchedule(amountCents, params.monthlyRate, params.term)
    : buildSacSchedule(amountCents, params.monthlyRate, params.term)
}

/** Calcula o empréstimo completo: parcelas, totais, taxa efetiva e tabela. */
export function calculateLoan(params: LoanParams): LoanResult {
  const schedule = buildSchedule(params)
  const totalPaidCents = schedule.reduce((sum, row) => sum + toCents(row.installment), 0)
  const totalInterestCents = schedule.reduce((sum, row) => sum + toCents(row.interest), 0)

  return {
    system: params.system,
    amount: fromCents(toCents(params.amount)),
    monthlyRate: params.monthlyRate,
    term: params.term,
    firstInstallment: schedule[0].installment,
    lastInstallment: schedule[schedule.length - 1].installment,
    totalPaid: fromCents(totalPaidCents),
    totalInterest: fromCents(totalInterestCents),
    effectiveAnnualRate: effectiveAnnualRate(params.monthlyRate),
    schedule,
  }
}

export interface SystemComparison {
  price: LoanResult
  sac: LoanResult
  /** Diferença de juros totais (Price - SAC). Positiva quando o SAC é mais barato. */
  interestDifference: number
  cheaperSystem: AmortizationSystem | 'tie'
}

/** Compara Tabela Price e SAC para os mesmos valor, taxa e prazo. */
export function compareSystems(params: Omit<LoanParams, 'system'>): SystemComparison {
  const price = calculateLoan({ ...params, system: 'price' })
  const sac = calculateLoan({ ...params, system: 'sac' })
  const interestDifference = fromCents(toCents(price.totalInterest) - toCents(sac.totalInterest))
  const cheaperSystem = interestDifference > 0 ? 'sac' : interestDifference < 0 ? 'price' : 'tie'
  return { price, sac, interestDifference, cheaperSystem }
}

export interface BalancePoint {
  period: number
  price: number
  sac: number
}

/** Série do saldo devedor ao longo do tempo (período 0 = valor financiado). */
export function balanceSeries(price: LoanResult, sac: LoanResult): BalancePoint[] {
  const length = Math.max(price.schedule.length, sac.schedule.length)
  const points: BalancePoint[] = [{ period: 0, price: price.amount, sac: sac.amount }]
  for (let i = 0; i < length; i++) {
    points.push({
      period: i + 1,
      price: price.schedule[i]?.balance ?? 0,
      sac: sac.schedule[i]?.balance ?? 0,
    })
  }
  return points
}
