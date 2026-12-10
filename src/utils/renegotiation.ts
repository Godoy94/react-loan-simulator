import type { AmortizationSystem, LoanResult } from '../types/loan'
import { calculateLoan } from './loan'
import { fromCents, toCents } from './money'

/** Dívida atual: saldo devedor, juros mensais e parcelas restantes do contrato vigente. */
export interface CurrentDebt {
  balance: number
  monthlyRate: number
  remainingTerm: number
  system: AmortizationSystem
}

/** Proposta de renegociação: desconto sobre o saldo e novas condições. */
export interface RenegotiationOffer {
  /** Desconto sobre o saldo devedor, em fração (0.3 = 30%). */
  discount: number
  monthlyRate: number
  term: number
  system: AmortizationSystem
}

export interface RenegotiationComparison {
  current: LoanResult
  offer: LoanResult
  /** Saldo devedor original. */
  originalBalance: number
  /** Saldo após o desconto (valor renegociado). */
  renegotiatedBalance: number
  discountAmount: number
  /** Economia no total pago (atual - proposta). Positiva = proposta mais vantajosa. */
  totalSavings: number
  /** Economia como fração do total pago no contrato atual. */
  savingsRatio: number
  /** Diferença entre a primeira parcela atual e a primeira parcela da proposta. */
  installmentDifference: number
  isAdvantageous: boolean
}

/** Resultado "zerado" quando o desconto é de 100% (dívida perdoada integralmente). */
function emptyLoan(offer: RenegotiationOffer): LoanResult {
  return {
    system: offer.system,
    amount: 0,
    monthlyRate: offer.monthlyRate,
    term: offer.term,
    firstInstallment: 0,
    lastInstallment: 0,
    totalPaid: 0,
    totalInterest: 0,
    effectiveAnnualRate: Math.pow(1 + offer.monthlyRate, 12) - 1,
    schedule: [],
  }
}

export function compareRenegotiation(
  debt: CurrentDebt,
  offer: RenegotiationOffer,
): RenegotiationComparison {
  if (!Number.isFinite(offer.discount) || offer.discount < 0 || offer.discount > 1) {
    throw new RangeError('Desconto inválido')
  }

  const current = calculateLoan({
    amount: debt.balance,
    monthlyRate: debt.monthlyRate,
    term: debt.remainingTerm,
    system: debt.system,
  })

  const balanceCents = toCents(debt.balance)
  const renegotiatedCents = Math.round(balanceCents * (1 - offer.discount))

  const renegotiated =
    renegotiatedCents === 0
      ? emptyLoan(offer)
      : calculateLoan({
          amount: fromCents(renegotiatedCents),
          monthlyRate: offer.monthlyRate,
          term: offer.term,
          system: offer.system,
        })

  const totalSavings = fromCents(toCents(current.totalPaid) - toCents(renegotiated.totalPaid))

  return {
    current,
    offer: renegotiated,
    originalBalance: fromCents(balanceCents),
    renegotiatedBalance: fromCents(renegotiatedCents),
    discountAmount: fromCents(balanceCents - renegotiatedCents),
    totalSavings,
    savingsRatio: current.totalPaid === 0 ? 0 : totalSavings / current.totalPaid,
    installmentDifference: fromCents(
      toCents(current.firstInstallment) - toCents(renegotiated.firstInstallment),
    ),
    isAdvantageous: totalSavings > 0,
  }
}
