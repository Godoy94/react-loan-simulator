import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { LoanResult } from '../types/loan'
import { niceAxisMax } from '../utils/chartAxis'
import { CHART_COLORS } from '../utils/chartColors'
import { formatBRL, formatBRLCompact } from '../utils/format'
import { balanceSeries } from '../utils/loan'

interface BalanceChartProps {
  price: LoanResult
  sac: LoanResult
  /** Quando definido, mostra apenas a série do sistema escolhido. */
  only?: 'price' | 'sac'
  title?: string
}

export function BalanceChart({ price, sac, only, title = 'Evolução do saldo devedor' }: BalanceChartProps) {
  const data = balanceSeries(price, sac)
  const showPrice = only !== 'sac'
  const showSac = only !== 'price'

  return (
    <section className="card" aria-labelledby="balance-chart-title">
      <div className="card__header">
        <div>
          <h2 id="balance-chart-title" className="card__title">
            {title}
          </h2>
          <p className="card__description">Saldo devedor ao final de cada mês</p>
        </div>
      </div>
      <div className="chart" role="img" aria-label={`${title}: gráfico de área com o saldo devedor mês a mês`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="gradPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.price} stopOpacity={0.35} />
                <stop offset="95%" stopColor={CHART_COLORS.price} stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gradSac" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.sac} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS.sac} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="period" tickLine={false} stroke="#64748b" fontSize={12} />
            <YAxis
              tickFormatter={(v: number) => formatBRLCompact(v)}
              tickLine={false}
              axisLine={false}
              stroke="#64748b"
              fontSize={12}
              width={80}
              domain={[0, niceAxisMax(Math.max(price.amount, sac.amount))]}
              allowDataOverflow={false}
            />
            <Tooltip formatter={(value) => formatBRL(Number(value))} labelFormatter={(label) => `Mês ${label}`} />
            {showPrice && showSac && <Legend />}
            {showPrice && (
              <Area
                type="monotone"
                dataKey="price"
                name="Tabela Price"
                stroke={CHART_COLORS.price}
                strokeWidth={2.5}
                fill="url(#gradPrice)"
              />
            )}
            {showSac && (
              <Area
                type="monotone"
                dataKey="sac"
                name="SAC"
                stroke={CHART_COLORS.sac}
                strokeWidth={2.5}
                fill="url(#gradSac)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
