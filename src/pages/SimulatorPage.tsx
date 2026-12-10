import { useState } from 'react'
import { AmortizationTable } from '../components/AmortizationTable'
import { BalanceChart } from '../components/BalanceChart'
import { PageHero } from '../components/Layout'
import { LoanForm } from '../components/LoanForm'
import { ResultsSummary } from '../components/ResultsSummary'
import { SYSTEM_LABELS } from '../types/loan'
import { calculateLoan } from '../utils/loan'
import type { LoanFormValues, ParsedLoan } from '../utils/validation'

const initialValues: LoanFormValues = {
  amount: '50.000,00',
  monthlyRate: '1,99',
  term: '36',
  system: 'price',
}

const initialLoan: ParsedLoan = { amount: 50000, monthlyRate: 0.0199, term: 36, system: 'price' }

export function SimulatorPage() {
  const [loan, setLoan] = useState<ParsedLoan>(initialLoan)
  const result = calculateLoan(loan)

  return (
    <>
      <PageHero
        title="Simule seu empréstimo com Tabela Price ou SAC"
        description="Informe o valor, a taxa de juros mensal e o prazo para ver o valor das parcelas, o total pago, os juros, a taxa efetiva anual e a tabela de amortização completa."
      />
      <main className="main">
        <div className="container grid-2">
          <section className="card" aria-labelledby="loan-form-title">
            <div className="card__header">
              <div>
                <h2 id="loan-form-title" className="card__title">
                  Dados do empréstimo
                </h2>
                <p className="card__description">Preencha os campos e clique em Simular.</p>
              </div>
            </div>
            <LoanForm initialValues={initialValues} onSubmit={setLoan} />
          </section>
          <div className="stack">
            <div>
              <span className={`badge badge--${result.system}`}>{SYSTEM_LABELS[result.system]}</span>
            </div>
            <ResultsSummary result={result} />
            <BalanceChart price={result} sac={result} only={result.system} />
            <AmortizationTable schedule={result.schedule} />
          </div>
        </div>
      </main>
    </>
  )
}
