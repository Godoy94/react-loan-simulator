import { describe, expect, it } from 'vitest'
import {
  balanceSeries,
  buildSchedule,
  calculateLoan,
  compareSystems,
  effectiveAnnualRate,
  monthlyRateFromAnnual,
  priceInstallment,
} from './loan'

const sum = (values: number[]) => Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100

describe('priceInstallment', () => {
  it('calcula a parcela fixa da Tabela Price (R$ 10.000, 1% a.m., 12x)', () => {
    expect(priceInstallment(10000, 0.01, 12)).toBeCloseTo(888.49, 2)
  })

  it('divide o valor igualmente quando a taxa é zero', () => {
    expect(priceInstallment(1200, 0, 12)).toBe(100)
  })

  it('retorna o próprio valor acrescido de juros para prazo de 1 mês', () => {
    expect(priceInstallment(1000, 0.05, 1)).toBeCloseTo(1050, 8)
  })
})

describe('effectiveAnnualRate', () => {
  it('converte taxa mensal em taxa efetiva anual', () => {
    expect(effectiveAnnualRate(0.01)).toBeCloseTo(0.126825, 6)
    expect(effectiveAnnualRate(0)).toBe(0)
  })

  it('é a inversa de monthlyRateFromAnnual', () => {
    expect(monthlyRateFromAnnual(effectiveAnnualRate(0.0199))).toBeCloseTo(0.0199, 10)
  })
})

describe('Tabela Price', () => {
  const result = calculateLoan({ amount: 10000, monthlyRate: 0.01, term: 12, system: 'price' })

  it('gera uma linha por período', () => {
    expect(result.schedule).toHaveLength(12)
    expect(result.schedule.map((r) => r.period)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  })

  it('mantém as parcelas praticamente constantes', () => {
    const installments = result.schedule.slice(0, -1).map((r) => r.installment)
    for (const installment of installments) {
      expect(installment).toBeCloseTo(888.49, 2)
    }
  })

  it('zera o saldo devedor no final', () => {
    expect(result.schedule.at(-1)?.balance).toBe(0)
  })

  it('amortiza exatamente o valor financiado', () => {
    expect(sum(result.schedule.map((r) => r.amortization))).toBe(10000)
  })

  it('respeita total pago = principal + juros', () => {
    expect(result.totalPaid).toBeCloseTo(result.amount + result.totalInterest, 2)
  })

  it('juros decrescem e amortização cresce ao longo do tempo', () => {
    const rows = result.schedule
    for (let i = 1; i < rows.length - 1; i++) {
      expect(rows[i].interest).toBeLessThan(rows[i - 1].interest)
      expect(rows[i].amortization).toBeGreaterThan(rows[i - 1].amortization)
    }
  })

  it('cada linha satisfaz prestação = juros + amortização e saldo final = inicial - amortização', () => {
    for (const row of result.schedule) {
      expect(row.installment).toBeCloseTo(row.interest + row.amortization, 2)
      expect(row.balance).toBeCloseTo(row.openingBalance - row.amortization, 2)
    }
  })

  it('calcula juros do primeiro período sobre o valor financiado', () => {
    expect(result.schedule[0].interest).toBe(100)
  })
})

describe('SAC', () => {
  const result = calculateLoan({ amount: 12000, monthlyRate: 0.02, term: 12, system: 'sac' })

  it('tem amortização constante', () => {
    const amortizations = result.schedule.map((r) => r.amortization)
    for (const a of amortizations) {
      expect(a).toBeCloseTo(1000, 2)
    }
  })

  it('tem parcelas decrescentes', () => {
    for (let i = 1; i < result.schedule.length; i++) {
      expect(result.schedule[i].installment).toBeLessThan(result.schedule[i - 1].installment)
    }
  })

  it('calcula a primeira parcela como amortização + juros do saldo', () => {
    // 1000 + 12000 * 2% = 1240
    expect(result.firstInstallment).toBe(1240)
  })

  it('calcula a última parcela sobre o saldo remanescente', () => {
    // 1000 + 1000 * 2% = 1020
    expect(result.lastInstallment).toBe(1020)
  })

  it('zera o saldo e amortiza o principal inteiro', () => {
    expect(result.schedule.at(-1)?.balance).toBe(0)
    expect(sum(result.schedule.map((r) => r.amortization))).toBe(12000)
  })

  it('soma total de juros conhecido', () => {
    // Juros = 2% * (12000 + 11000 + ... + 1000) = 2% * 78000 = 1560
    expect(result.totalInterest).toBe(1560)
    expect(result.totalPaid).toBe(13560)
  })
})

describe('taxa zero', () => {
  it.each(['price', 'sac'] as const)('%s não cobra juros', (system) => {
    const result = calculateLoan({ amount: 5000, monthlyRate: 0, term: 10, system })
    expect(result.totalInterest).toBe(0)
    expect(result.totalPaid).toBe(5000)
    expect(result.effectiveAnnualRate).toBe(0)
  })
})

describe('arredondamento em centavos', () => {
  it('ajusta a última parcela do SAC para zerar o saldo (R$ 10.000 / 3)', () => {
    const rows = buildSchedule({ amount: 10000, monthlyRate: 0, term: 3, system: 'sac' })
    expect(rows.map((r) => r.amortization)).toEqual([3333.33, 3333.33, 3333.34])
    expect(rows.at(-1)?.balance).toBe(0)
  })

  it('ajusta a última parcela da Price para zerar o saldo', () => {
    const rows = buildSchedule({ amount: 1000, monthlyRate: 0.015, term: 7, system: 'price' })
    expect(rows.at(-1)?.balance).toBe(0)
    expect(sum(rows.map((r) => r.amortization))).toBe(1000)
  })

  it('mantém o saldo sempre não negativo em prazos longos', () => {
    for (const system of ['price', 'sac'] as const) {
      const rows = buildSchedule({ amount: 350000.55, monthlyRate: 0.0089, term: 420, system })
      expect(rows.every((r) => r.balance >= 0)).toBe(true)
      expect(rows.at(-1)?.balance).toBe(0)
    }
  })
})

describe('validação de parâmetros', () => {
  it('rejeita valor não positivo', () => {
    expect(() => calculateLoan({ amount: 0, monthlyRate: 0.01, term: 12, system: 'price' })).toThrow(RangeError)
  })

  it('rejeita taxa negativa', () => {
    expect(() => calculateLoan({ amount: 100, monthlyRate: -0.01, term: 12, system: 'price' })).toThrow(RangeError)
  })

  it('rejeita prazo não inteiro ou fora do limite', () => {
    expect(() => calculateLoan({ amount: 100, monthlyRate: 0.01, term: 1.5, system: 'sac' })).toThrow(RangeError)
    expect(() => calculateLoan({ amount: 100, monthlyRate: 0.01, term: 0, system: 'sac' })).toThrow(RangeError)
    expect(() => calculateLoan({ amount: 100, monthlyRate: 0.01, term: 601, system: 'sac' })).toThrow(RangeError)
  })
})

describe('compareSystems', () => {
  it('mostra que o SAC cobra menos juros que a Price para a mesma taxa', () => {
    const comparison = compareSystems({ amount: 50000, monthlyRate: 0.0199, term: 36 })
    expect(comparison.cheaperSystem).toBe('sac')
    expect(comparison.interestDifference).toBeGreaterThan(0)
    expect(comparison.interestDifference).toBeCloseTo(
      comparison.price.totalInterest - comparison.sac.totalInterest,
      2,
    )
  })

  it('empata quando não há juros', () => {
    const comparison = compareSystems({ amount: 50000, monthlyRate: 0, term: 36 })
    expect(comparison.cheaperSystem).toBe('tie')
    expect(comparison.interestDifference).toBe(0)
  })

  it('SAC começa com parcela maior e termina com parcela menor que a Price', () => {
    const { price, sac } = compareSystems({ amount: 50000, monthlyRate: 0.0199, term: 36 })
    expect(sac.firstInstallment).toBeGreaterThan(price.firstInstallment)
    expect(sac.lastInstallment).toBeLessThan(price.lastInstallment)
  })
})

describe('balanceSeries', () => {
  it('começa no valor financiado e termina em zero', () => {
    const { price, sac } = compareSystems({ amount: 8000, monthlyRate: 0.015, term: 24 })
    const series = balanceSeries(price, sac)
    expect(series).toHaveLength(25)
    expect(series[0]).toEqual({ period: 0, price: 8000, sac: 8000 })
    expect(series.at(-1)).toEqual({ period: 24, price: 0, sac: 0 })
  })

  it('mostra o SAC reduzindo o saldo mais rápido que a Price', () => {
    const { price, sac } = compareSystems({ amount: 8000, monthlyRate: 0.015, term: 24 })
    const series = balanceSeries(price, sac)
    for (let i = 1; i < series.length - 1; i++) {
      expect(series[i].sac).toBeLessThan(series[i].price)
    }
  })
})
