import type { AmortizationRow } from '../types/loan'

/** Exporta a tabela como CSV (separador ";" e vírgula decimal, padrão do Excel pt-BR). */
export function scheduleToCsv(schedule: AmortizationRow[]): string {
  const num = (value: number) => value.toFixed(2).replace('.', ',')
  const header = ['Parcela', 'Saldo inicial', 'Prestação', 'Juros', 'Amortização', 'Saldo devedor']
  const lines = schedule.map((row) =>
    [
      row.period,
      num(row.openingBalance),
      num(row.installment),
      num(row.interest),
      num(row.amortization),
      num(row.balance),
    ].join(';'),
  )
  return [header.join(';'), ...lines].join('\n')
}
