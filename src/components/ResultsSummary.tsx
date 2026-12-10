import type { LoanResult } from '../types/loan'
import { SYSTEM_LABELS } from '../types/loan'
import { formatBRL, formatPercent } from '../utils/format'
import { StatCard } from './StatCard'

export function ResultsSummary({ result }: { result: LoanResult }) {
  const isPrice = result.system === 'price'
  return (
    <section aria-label="Resultado da simulação" className="stats">
      <StatCard
        label={isPrice ? 'Parcela fixa' : 'Primeira parcela'}
        value={formatBRL(result.firstInstallment)}
        hint={isPrice ? SYSTEM_LABELS.price : `Última: ${formatBRL(result.lastInstallment)}`}
        tone="primary"
      />
      <StatCard label="Total pago" value={formatBRL(result.totalPaid)} hint={`Em ${result.term} meses`} />
      <StatCard
        label="Total de juros"
        value={formatBRL(result.totalInterest)}
        hint={`${formatPercent(result.totalInterest / result.amount)} do valor financiado`}
      />
      <StatCard
        label="Taxa efetiva anual"
        value={formatPercent(result.effectiveAnnualRate)}
        hint={`${formatPercent(result.monthlyRate)} a.m. capitalizado`}
      />
    </section>
  )
}
