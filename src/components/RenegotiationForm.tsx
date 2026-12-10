import { useState, type FormEvent } from 'react'
import type {
  DebtFormValues,
  FieldErrors,
  OfferFormValues,
  ParsedDebt,
  ParsedOffer,
} from '../utils/validation'
import { validateDebtForm, validateOfferForm } from '../utils/validation'
import { SystemSelector } from './SystemSelector'
import { TextField } from './TextField'

interface RenegotiationFormProps {
  initialDebt: DebtFormValues
  initialOffer: OfferFormValues
  onSubmit: (debt: ParsedDebt, offer: ParsedOffer) => void
}

export function RenegotiationForm({ initialDebt, initialOffer, onSubmit }: RenegotiationFormProps) {
  const [debt, setDebt] = useState<DebtFormValues>(initialDebt)
  const [offer, setOffer] = useState<OfferFormValues>(initialOffer)
  const [debtErrors, setDebtErrors] = useState<FieldErrors<DebtFormValues>>({})
  const [offerErrors, setOfferErrors] = useState<FieldErrors<OfferFormValues>>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const debtResult = validateDebtForm(debt)
    const offerResult = validateOfferForm(offer)
    setDebtErrors(debtResult.ok ? {} : debtResult.errors)
    setOfferErrors(offerResult.ok ? {} : offerResult.errors)
    if (debtResult.ok && offerResult.ok) {
      onSubmit(debtResult.data, offerResult.data)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate aria-label="Dados da renegociação">
      <div className="reneg-forms">
        <div className="form-section form">
          <h3>
            <span className="dot" style={{ background: '#dc2626' }} aria-hidden="true" />
            Dívida atual
          </h3>
          <TextField
            label="Saldo devedor"
            prefix="R$"
            value={debt.balance}
            onChange={(v) => setDebt((p) => ({ ...p, balance: v }))}
            error={debtErrors.balance}
          />
          <TextField
            label="Juros mensais atuais"
            suffix="% a.m."
            value={debt.monthlyRate}
            onChange={(v) => setDebt((p) => ({ ...p, monthlyRate: v }))}
            error={debtErrors.monthlyRate}
          />
          <TextField
            label="Parcelas restantes"
            suffix="meses"
            value={debt.remainingTerm}
            onChange={(v) => setDebt((p) => ({ ...p, remainingTerm: v }))}
            error={debtErrors.remainingTerm}
          />
          <SystemSelector
            name="debt-system"
            legend="Sistema do contrato atual"
            value={debt.system}
            onChange={(s) => setDebt((p) => ({ ...p, system: s }))}
          />
        </div>

        <div className="form-section form">
          <h3>
            <span className="dot" style={{ background: '#16a34a' }} aria-hidden="true" />
            Proposta de renegociação
          </h3>
          <TextField
            label="Desconto sobre o saldo"
            suffix="%"
            value={offer.discount}
            onChange={(v) => setOffer((p) => ({ ...p, discount: v }))}
            error={offerErrors.discount}
            hint="Desconto concedido sobre o saldo devedor."
          />
          <TextField
            label="Nova taxa de juros"
            suffix="% a.m."
            value={offer.monthlyRate}
            onChange={(v) => setOffer((p) => ({ ...p, monthlyRate: v }))}
            error={offerErrors.monthlyRate}
          />
          <TextField
            label="Novo prazo"
            suffix="meses"
            value={offer.term}
            onChange={(v) => setOffer((p) => ({ ...p, term: v }))}
            error={offerErrors.term}
          />
          <SystemSelector
            name="offer-system"
            legend="Sistema da proposta"
            value={offer.system}
            onChange={(s) => setOffer((p) => ({ ...p, system: s }))}
          />
        </div>
      </div>
      <button type="submit" className="button">
        Comparar proposta
      </button>
    </form>
  )
}
