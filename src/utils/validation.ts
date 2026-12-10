import type { AmortizationSystem } from '../types/loan'
import { parseBRNumber } from './format'
import { LIMITS } from './loan'

/** Valores brutos (texto) de um formulário de empréstimo. A taxa é informada em % a.m. */
export interface LoanFormValues {
  amount: string
  monthlyRate: string
  term: string
  system: AmortizationSystem
}

export interface DebtFormValues {
  balance: string
  monthlyRate: string
  remainingTerm: string
  system: AmortizationSystem
}

export interface OfferFormValues {
  discount: string
  monthlyRate: string
  term: string
  system: AmortizationSystem
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>

export interface ParsedLoan {
  amount: number
  /** Taxa mensal em fração. */
  monthlyRate: number
  term: number
  system: AmortizationSystem
}

type Validation<T, P> = { ok: true; data: P } | { ok: false; errors: FieldErrors<T> }

function validateAmount(raw: string, label = 'valor'): { value?: number; error?: string } {
  const value = parseBRNumber(raw)
  if (value === null) return { error: `Informe o ${label}.` }
  if (value <= 0) return { error: `O ${label} deve ser maior que zero.` }
  if (value > LIMITS.maxAmount) return { error: `O ${label} máximo é R$ 1.000.000.000,00.` }
  return { value }
}

function validateRate(raw: string): { value?: number; error?: string } {
  const value = parseBRNumber(raw)
  if (value === null) return { error: 'Informe a taxa de juros mensal.' }
  if (value < 0) return { error: 'A taxa de juros não pode ser negativa.' }
  if (value > 100) return { error: 'A taxa de juros máxima é 100% a.m.' }
  return { value: value / 100 }
}

function validateTerm(raw: string, label = 'prazo'): { value?: number; error?: string } {
  const value = parseBRNumber(raw)
  if (value === null) return { error: `Informe o ${label}.` }
  if (!Number.isInteger(value)) return { error: `O ${label} deve ser um número inteiro de meses.` }
  if (value < LIMITS.minTerm) return { error: `O ${label} mínimo é 1 mês.` }
  if (value > LIMITS.maxTerm) return { error: `O ${label} máximo é ${LIMITS.maxTerm} meses.` }
  return { value }
}

export function validateLoanForm(values: LoanFormValues): Validation<LoanFormValues, ParsedLoan> {
  const errors: FieldErrors<LoanFormValues> = {}
  const amount = validateAmount(values.amount)
  const rate = validateRate(values.monthlyRate)
  const term = validateTerm(values.term)
  if (amount.error) errors.amount = amount.error
  if (rate.error) errors.monthlyRate = rate.error
  if (term.error) errors.term = term.error

  if (amount.value === undefined || rate.value === undefined || term.value === undefined) {
    return { ok: false, errors }
  }
  return {
    ok: true,
    data: { amount: amount.value, monthlyRate: rate.value, term: term.value, system: values.system },
  }
}

export interface ParsedDebt {
  balance: number
  monthlyRate: number
  remainingTerm: number
  system: AmortizationSystem
}

export interface ParsedOffer {
  discount: number
  monthlyRate: number
  term: number
  system: AmortizationSystem
}

export function validateDebtForm(values: DebtFormValues): Validation<DebtFormValues, ParsedDebt> {
  const errors: FieldErrors<DebtFormValues> = {}
  const balance = validateAmount(values.balance, 'saldo devedor')
  const rate = validateRate(values.monthlyRate)
  const term = validateTerm(values.remainingTerm, 'prazo restante')
  if (balance.error) errors.balance = balance.error
  if (rate.error) errors.monthlyRate = rate.error
  if (term.error) errors.remainingTerm = term.error

  if (balance.value === undefined || rate.value === undefined || term.value === undefined) {
    return { ok: false, errors }
  }
  return {
    ok: true,
    data: {
      balance: balance.value,
      monthlyRate: rate.value,
      remainingTerm: term.value,
      system: values.system,
    },
  }
}

export function validateOfferForm(values: OfferFormValues): Validation<OfferFormValues, ParsedOffer> {
  const errors: FieldErrors<OfferFormValues> = {}
  const discount = parseBRNumber(values.discount)
  let discountFraction: number | undefined
  if (discount === null) errors.discount = 'Informe o desconto (use 0 se não houver).'
  else if (discount < 0 || discount > 100) errors.discount = 'O desconto deve estar entre 0% e 100%.'
  else discountFraction = discount / 100

  const rate = validateRate(values.monthlyRate)
  const term = validateTerm(values.term, 'novo prazo')
  if (rate.error) errors.monthlyRate = rate.error
  if (term.error) errors.term = term.error

  if (discountFraction === undefined || rate.value === undefined || term.value === undefined) {
    return { ok: false, errors }
  }
  return {
    ok: true,
    data: {
      discount: discountFraction,
      monthlyRate: rate.value,
      term: term.value,
      system: values.system,
    },
  }
}
