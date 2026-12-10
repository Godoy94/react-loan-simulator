import { useState } from 'react'
import { BalanceChart } from '../components/BalanceChart'
import { PageHero } from '../components/Layout'
import { LoanForm } from '../components/LoanForm'
import type { LoanResult } from '../types/loan'
import { SYSTEM_LABELS } from '../types/loan'
import { formatBRL, formatPercent } from '../utils/format'
import { compareSystems } from '../utils/loan'
import type { LoanFormValues, ParsedLoan } from '../utils/validation'

const initialValues: LoanFormValues = {
  amount: '50.000,00',
  monthlyRate: '1,99',
  term: '36',
  system: 'price',
}

function SystemCard({ result }: { result: LoanResult }) {
  return (
    <article className={`compare-card compare-card--${result.system}`}>
      <h3>
        <span className={`badge badge--${result.system}`}>{SYSTEM_LABELS[result.system]}</span>
      </h3>
      <dl className="kv">
        <dt>Primeira parcela</dt>
        <dd>{formatBRL(result.firstInstallment)}</dd>
        <dt>Última parcela</dt>
        <dd>{formatBRL(result.lastInstallment)}</dd>
        <dt>Total pago</dt>
        <dd>{formatBRL(result.totalPaid)}</dd>
        <dt>Total de juros</dt>
        <dd>{formatBRL(result.totalInterest)}</dd>
        <dt>Taxa efetiva anual</dt>
        <dd>{formatPercent(result.effectiveAnnualRate)}</dd>
      </dl>
    </article>
  )
}

export function ComparisonPage() {
  const [loan, setLoan] = useState<Omit<ParsedLoan, 'system'>>({
    amount: 50000,
    monthlyRate: 0.0199,
    term: 36,
  })
  const comparison = compareSystems(loan)

  const rows = Array.from({ length: comparison.price.term }, (_, i) => ({
    period: i + 1,
    price: comparison.price.schedule[i],
    sac: comparison.sac.schedule[i],
  }))

  return (
    <>
      <PageHero
        title="Compare a Tabela Price com o SAC"
        description="Veja lado a lado como cada sistema de amortização afeta o valor das parcelas, o total de juros e a velocidade de redução do saldo devedor."
      />
      <main className="main">
        <div className="container grid-2">
          <section className="card" aria-labelledby="compare-form-title">
            <div className="card__header">
              <div>
                <h2 id="compare-form-title" className="card__title">
                  Dados do empréstimo
                </h2>
                <p className="card__description">Os dois sistemas usam os mesmos parâmetros.</p>
              </div>
            </div>
            <LoanForm
              initialValues={initialValues}
              hideSystem
              onSubmit={({ amount, monthlyRate, term }) => setLoan({ amount, monthlyRate, term })}
            />
            <p className="table-note">
              <strong>Price:</strong> parcelas fixas, juros maiores no início. <strong>SAC:</strong> amortização
              constante, parcelas decrescentes e, em geral, menos juros no total.
            </p>
          </section>

          <div className="stack">
            <div className="compare-grid">
              <SystemCard result={comparison.price} />
              <SystemCard result={comparison.sac} />
            </div>

            <div
              className={`callout ${comparison.cheaperSystem === 'tie' ? '' : 'callout--success'}`}
              role="status"
            >
              <div>
                {comparison.cheaperSystem === 'tie' ? (
                  <strong>Os dois sistemas têm o mesmo custo total.</strong>
                ) : (
                  <>
                    <strong>
                      O {SYSTEM_LABELS[comparison.cheaperSystem]} custa{' '}
                      {formatBRL(Math.abs(comparison.interestDifference))} a menos em juros.
                    </strong>
                    <span>
                      No SAC a primeira parcela é {formatBRL(comparison.sac.firstInstallment)}, contra{' '}
                      {formatBRL(comparison.price.firstInstallment)} na Price.
                    </span>
                  </>
                )}
              </div>
            </div>

            <BalanceChart price={comparison.price} sac={comparison.sac} />

            <section className="card" aria-labelledby="compare-table-title">
              <div className="card__header">
                <div>
                  <h2 id="compare-table-title" className="card__title">
                    Parcelas mês a mês
                  </h2>
                </div>
              </div>
              <div className="table-wrapper" tabIndex={0} role="region" aria-label="Parcelas mês a mês">
                <table className="table-compare">
                  <thead>
                    <tr>
                      <th scope="col" className="col-period">
                        Nº
                      </th>
                      <th scope="col">Parcela Price</th>
                      <th scope="col">Saldo Price</th>
                      <th scope="col">Parcela SAC</th>
                      <th scope="col">Saldo SAC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.period}>
                        <td className="col-period">{row.period}</td>
                        <td>{formatBRL(row.price.installment)}</td>
                        <td>{formatBRL(row.price.balance)}</td>
                        <td>{formatBRL(row.sac.installment)}</td>
                        <td>{formatBRL(row.sac.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  )
}
