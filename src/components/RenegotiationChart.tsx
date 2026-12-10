import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { LoanResult } from '../types/loan'
import { formatBRL, formatBRLCompact } from '../utils/format'
import { niceAxisMax } from '../utils/chartAxis'
import { CHART_COLORS } from '../utils/chartColors'

interface RenegotiationChartProps {
  current: LoanResult
  offer: LoanResult
}

export function RenegotiationChart({ current, offer }: RenegotiationChartProps) {
  const length = Math.max(current.term, offer.term)
  const data = [{ period: 0, current: current.amount, offer: offer.amount }]
  for (let i = 0; i < length; i++) {
    data.push({
      period: i + 1,
      current: current.schedule[i]?.balance ?? 0,
      offer: offer.schedule[i]?.balance ?? 0,
    })
  }

  return (
    <section className="card" aria-labelledby="reneg-chart-title">
      <div className="card__header">
        <div>
          <h2 id="reneg-chart-title" className="card__title">
            Saldo devedor: contrato atual x proposta
          </h2>
          <p className="card__description">A proposta começa a partir do saldo já com desconto.</p>
        </div>
      </div>
      <div className="chart" role="img" aria-label="Gráfico comparando o saldo devedor do contrato atual e da proposta">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="period" tickLine={false} stroke="#64748b" fontSize={12} />
            <YAxis
              tickFormatter={(v: number) => formatBRLCompact(v)}
              tickLine={false}
              axisLine={false}
              stroke="#64748b"
              fontSize={12}
              width={80}
              domain={[0, niceAxisMax(Math.max(current.amount, offer.amount))]}
            />
            <Tooltip formatter={(value) => formatBRL(Number(value))} labelFormatter={(l) => `Mês ${l}`} />
            <Legend />
            <Line
              type="monotone"
              dataKey="current"
              name="Contrato atual"
              stroke={CHART_COLORS.current}
              strokeWidth={2.5}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="offer"
              name="Proposta"
              stroke={CHART_COLORS.offer}
              strokeWidth={2.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
