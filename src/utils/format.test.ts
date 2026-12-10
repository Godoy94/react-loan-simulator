import { describe, expect, it } from 'vitest'
import { formatBRL, formatPercent, parseBRNumber } from './format'
import { validateDebtForm, validateLoanForm, validateOfferForm } from './validation'

const normalize = (text: string) => text.replace(/\u00a0/g, ' ')

describe('formatBRL', () => {
  it('formata em reais com vírgula decimal', () => {
    expect(normalize(formatBRL(1234.5))).toBe('R$ 1.234,50')
    expect(normalize(formatBRL(0))).toBe('R$ 0,00')
  })
})

describe('formatPercent', () => {
  it('formata frações como percentual', () => {
    expect(formatPercent(0.0199)).toBe('1,99%')
  })
})

describe('parseBRNumber', () => {
  it.each([
    ['1.234,56', 1234.56],
    ['1234,56', 1234.56],
    ['1234.56', 1234.56],
    ['R$ 1.234,56', 1234.56],
    ['10.000', 10000],
    ['1.234.567', 1234567],
    ['1,5', 1.5],
    ['36', 36],
    ['0', 0],
  ])('converte "%s" em %d', (input, expected) => {
    expect(parseBRNumber(input)).toBe(expected)
  })

  it.each(['', 'abc', '12a', '1,2,3'])('retorna null para "%s"', (input) => {
    expect(parseBRNumber(input)).toBeNull()
  })
})

describe('validateLoanForm', () => {
  it('aceita valores válidos e converte a taxa para fração', () => {
    const result = validateLoanForm({ amount: '50.000,00', monthlyRate: '1,99', term: '36', system: 'price' })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data.amount).toBe(50000)
      expect(result.data.monthlyRate).toBeCloseTo(0.0199, 10)
      expect(result.data.term).toBe(36)
    }
  })

  it('retorna erros para campos vazios', () => {
    const result = validateLoanForm({ amount: '', monthlyRate: '', term: '', system: 'sac' })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.amount).toBeDefined()
      expect(result.errors.monthlyRate).toBeDefined()
      expect(result.errors.term).toBeDefined()
    }
  })

  it('rejeita valor negativo, prazo fracionado e taxa acima de 100%', () => {
    const result = validateLoanForm({ amount: '-10', monthlyRate: '150', term: '12,5', system: 'price' })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.amount).toMatch(/maior que zero/)
      expect(result.errors.monthlyRate).toMatch(/máxima/)
      expect(result.errors.term).toMatch(/inteiro/)
    }
  })

  it('aceita taxa zero', () => {
    const result = validateLoanForm({ amount: '1000', monthlyRate: '0', term: '10', system: 'price' })
    expect(result.ok).toBe(true)
  })
})

describe('validateDebtForm / validateOfferForm', () => {
  it('valida a dívida atual', () => {
    const result = validateDebtForm({ balance: '12.000', monthlyRate: '8,5', remainingTerm: '24', system: 'price' })
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.data.balance).toBe(12000)
  })

  it('rejeita desconto acima de 100%', () => {
    const result = validateOfferForm({ discount: '120', monthlyRate: '2', term: '12', system: 'price' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.discount).toMatch(/entre 0% e 100%/)
  })

  it('aceita desconto zero', () => {
    const result = validateOfferForm({ discount: '0', monthlyRate: '2', term: '12', system: 'price' })
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.data.discount).toBe(0)
  })
})
