import { useState } from 'react'
import { PageHero } from '../components/Layout'
import { RenegotiationChart } from '../components/RenegotiationChart'
import { RenegotiationForm } from '../components/RenegotiationForm'
import { StatCard } from '../components/StatCard'
import type { LoanResult } from '../types/loan'
import { SYSTEM_LABELS } from '../types/loan'
import { formatBRL, formatPercent } from '../utils/format'
import { compareRenegotiation } from '../utils/renegotiation'
import type { CurrentDebt, RenegotiationOffer } from '../utils/renegotiation'
import type { DebtFormValues, OfferFormValues } from '../utils/validation'

const initialDebtForm: DebtFormValues = {
  balance: '12.000,00',
  monthlyRate: '8,5',
  remainingTerm: '24',
  system: 'price',
}

const initialOfferForm: OfferFormValues = {
  discount: '35',
  monthlyRate: '2,5',
  term: '24',
  system: 'price',
}

function DebtCard({ title, result, balance, color }: { title: string; result: LoanResult; balance: number; color: string }) {
  return (
    <article className="compare-card" style={{ borderTop: `4px solid ${color}` }}>
      <h3>
        <span className="dot" style={{ background: color }} aria-hidden="true" />
        {title}
        <span className={`badge badge--${result.system}`}>{SYSTEM_LABELS[result.system]}</span>
      </h3>
      <dl className="kv">
        <dt>Saldo a financiar</dt>
        <dd>{formatBRL(balance)}</dd>
        <dt>Juros mensais</dt>
        <dd>{formatPercent(result.monthlyRate)} a.m.</dd>
        <dt>Prazo</dt>
        <dd>{result.term} meses</dd>
        <dt>Primeira parcela</dt>
        <dd>{formatBRL(result.firstInstallment)}</dd>
        <dt>Última parcela</dt>
        <dd>{formatBRL(result.lastInstallment)}</dd>
        <dt>Total de juros</dt>
        <dd>{formatBRL(result.totalInterest)}</dd>
        <dt>Total a pagar</dt>
        <dd>{formatBRL(result.totalPaid)}</dd>
      </dl>
    </article>
  )
}

export function RenegotiationPage() {
  const [debt, setDebt] = useState<CurrentDebt>({
    balance: 12000,
    monthlyRate: 0.085,
    remainingTerm: 24,
    system: 'price',
  })
  const [offer, setOffer] = useState<RenegotiationOffer>({
    discount: 0.35,
    monthlyRate: 0.025,
    term: 24,
    system: 'price',
  })

  const comparison = compareRenegotiation(debt, offer)
  const savingsTone = comparison.isAdvantageous ? 'success' : comparison.totalSavings < 0 ? 'danger' : 'default'

  return (
    <>
      <PageHero
        title="Renegocie sua dívida e veja quanto você economiza"
        description="Compare o contrato atual com uma proposta de renegociação com desconto sobre o saldo devedor, nova taxa de juros e novo prazo."
      />
      <main className="main">
        <div className="container stack">
          <section className="card" aria-labelledby="reneg-form-title">
            <div className="card__header">
              <div>
                <h2 id="reneg-form-title" className="card__title">
                  Dívida atual e proposta
                </h2>
                <p className="card__description">
                  Informe as condições do contrato vigente e da oferta recebida.
                </p>
              </div>
            </div>
            <RenegotiationForm
              initialDebt={initialDebtForm}
              initialOffer={initialOfferForm}
              onSubmit={(d, o) => {
                setDebt(d)
                setOffer(o)
              }}
            />
          </section>

          <section className="stats" aria-label="Resumo da renegociação">
            <StatCard
              label="Desconto no saldo"
              value={formatBRL(comparison.discountAmount)}
              hint={`${formatPercent(offer.discount)} de ${formatBRL(comparison.originalBalance)}`}
            />
            <StatCard label="Saldo renegociado" value={formatBRL(comparison.renegotiatedBalance)} />
            <StatCard
              label={comparison.totalSavings >= 0 ? 'Economia total' : 'Custo adicional'}
              value={formatBRL(Math.abs(comparison.totalSavings))}
              hint={`${formatPercent(Math.abs(comparison.savingsRatio))} do total atual`}
              tone={savingsTone}
            />
            <StatCard
              label="Diferença na 1ª parcela"
              value={formatBRL(comparison.installmentDifference)}
              hint={
                comparison.installmentDifference >= 0
                  ? 'Parcela menor na proposta'
                  : 'Parcela maior na proposta'
              }
            />
          </section>

          <div
            className={`callout ${comparison.isAdvantageous ? 'callout--success' : 'callout--warning'}`}
            role="status"
          >
            <div>
              {comparison.isAdvantageous ? (
                <>
                  <strong>A proposta é vantajosa.</strong>
                  <span>
                    Mantendo o contrato atual você pagaria {formatBRL(comparison.current.totalPaid)}; com a
                    renegociação, {formatBRL(comparison.offer.totalPaid)}. Economia de{' '}
                    {formatBRL(comparison.totalSavings)}.
                  </span>
                </>
              ) : (
                <>
                  <strong>A proposta não reduz o total pago.</strong>
                  <span>
                    O total da proposta ({formatBRL(comparison.offer.totalPaid)}) é maior ou igual ao do contrato
                    atual ({formatBRL(comparison.current.totalPaid)}). Avalie pedir um desconto maior ou uma taxa
                    menor.
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="compare-grid">
            <DebtCard
              title="Contrato atual"
              result={comparison.current}
              balance={comparison.originalBalance}
              color="#dc2626"
            />
            <DebtCard
              title="Proposta de renegociação"
              result={comparison.offer}
              balance={comparison.renegotiatedBalance}
              color="#16a34a"
            />
          </div>

          <RenegotiationChart current={comparison.current} offer={comparison.offer} />
        </div>
      </main>
    </>
  )
}
