import { useState, type FormEvent } from 'react'
import type { LoanFormValues, FieldErrors, ParsedLoan } from '../utils/validation'
import { validateLoanForm } from '../utils/validation'
import { SystemSelector } from './SystemSelector'
import { TextField } from './TextField'

interface LoanFormProps {
  initialValues: LoanFormValues
  onSubmit: (loan: ParsedLoan) => void
  hideSystem?: boolean
}

export function LoanForm({ initialValues, onSubmit, hideSystem = false }: LoanFormProps) {


  const [values, setValues] = useState<LoanFormValues>(initialValues)
  const [errors, setErrors] = useState<FieldErrors<LoanFormValues>>({})

  function update<K extends keyof LoanFormValues>(key: K, value: LoanFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = validateLoanForm(values)
    if (result.ok) {
      setErrors({})
      onSubmit(result.data)
    } else {
      setErrors(result.errors)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate aria-label="Dados do empréstimo">
      <TextField
        label="Valor do empréstimo"
        prefix="R$"
        placeholder="50.000,00"
        value={values.amount}
        onChange={(v) => update('amount', v)}
        error={errors.amount}
      />
      <TextField
        label="Taxa de juros mensal"
        suffix="% a.m."
        placeholder="1,99"
        value={values.monthlyRate}
        onChange={(v) => update('monthlyRate', v)}
        error={errors.monthlyRate}
      />
      <TextField
        label="Prazo"
        suffix="meses"
        placeholder="36"
        value={values.term}
        onChange={(v) => update('term', v)}
        error={errors.term}
      />
      {!hideSystem && (
        <SystemSelector name="loan-system" value={values.system} onChange={(s) => update('system', s)} />
      )}
      <button type="submit" className="button">
        Simular
      </button>
    </form>
  )
}
