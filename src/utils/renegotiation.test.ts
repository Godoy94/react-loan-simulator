import { describe, expect, it } from 'vitest'
import { calculateLoan } from './loan'
import { compareRenegotiation } from './renegotiation'

const debt = { balance: 12000, monthlyRate: 0.085, remainingTerm: 24, system: 'price' } as const

describe('compareRenegotiation', () => {
  it('aplica o desconto sobre o saldo devedor', () => {
    const result = compareRenegotiation(debt, { discount: 0.35, monthlyRate: 0.025, term: 24, system: 'price' })
    expect(result.originalBalance).toBe(12000)
    expect(result.discountAmount).toBe(4200)
    expect(result.renegotiatedBalance).toBe(7800)
    expect(result.offer.amount).toBe(7800)
  })

  it('o contrato atual equivale a um empréstimo com o saldo devedor', () => {
    const result = compareRenegotiation(debt, { discount: 0, monthlyRate: 0.085, term: 24, system: 'price' })
    const loan = calculateLoan({ amount: 12000, monthlyRate: 0.085, term: 24, system: 'price' })
    expect(result.current.totalPaid).toBe(loan.totalPaid)
  })

  it('identifica proposta vantajosa e calcula a economia', () => {
    const result = compareRenegotiation(debt, { discount: 0.35, monthlyRate: 0.025, term: 24, system: 'price' })
    expect(result.isAdvantageous).toBe(true)
    expect(result.totalSavings).toBeCloseTo(result.current.totalPaid - result.offer.totalPaid, 2)
    expect(result.totalSavings).toBeGreaterThan(0)
    expect(result.savingsRatio).toBeCloseTo(result.totalSavings / result.current.totalPaid, 10)
    expect(result.installmentDifference).toBeCloseTo(
      result.current.firstInstallment - result.offer.firstInstallment,
      2,
    )
  })

  it('identifica proposta desvantajosa quando o prazo muito longo aumenta os juros', () => {
    const result = compareRenegotiation(
      { balance: 10000, monthlyRate: 0.01, remainingTerm: 6, system: 'price' },
      { discount: 0, monthlyRate: 0.03, term: 60, system: 'price' },
    )
    expect(result.isAdvantageous).toBe(false)
    expect(result.totalSavings).toBeLessThan(0)
  })

  it('sem desconto e com as mesmas condições, não há economia', () => {
    const result = compareRenegotiation(debt, {
      discount: 0,
      monthlyRate: debt.monthlyRate,
      term: debt.remainingTerm,
      system: debt.system,
    })
    expect(result.totalSavings).toBe(0)
    expect(result.isAdvantageous).toBe(false)
  })

  it('trata desconto de 100% como dívida perdoada', () => {
    const result = compareRenegotiation(debt, { discount: 1, monthlyRate: 0.02, term: 12, system: 'sac' })
    expect(result.renegotiatedBalance).toBe(0)
    expect(result.offer.totalPaid).toBe(0)
    expect(result.offer.schedule).toHaveLength(0)
    expect(result.totalSavings).toBe(result.current.totalPaid)
  })

  it('permite sistemas diferentes entre contrato e proposta', () => {
    const result = compareRenegotiation(
      { ...debt, system: 'price' },
      { discount: 0.2, monthlyRate: 0.03, term: 18, system: 'sac' },
    )
    expect(result.current.system).toBe('price')
    expect(result.offer.system).toBe('sac')
    expect(result.offer.schedule.at(-1)?.balance).toBe(0)
  })

  it('rejeita desconto fora de 0% a 100%', () => {
    expect(() => compareRenegotiation(debt, { discount: -0.1, monthlyRate: 0.02, term: 12, system: 'price' })).toThrow(
      RangeError,
    )
    expect(() => compareRenegotiation(debt, { discount: 1.5, monthlyRate: 0.02, term: 12, system: 'price' })).toThrow(
      RangeError,
    )
  })
})
