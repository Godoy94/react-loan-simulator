import type { AmortizationSystem } from '../types/loan'

interface SystemSelectorProps {
  name: string
  legend?: string
  value: AmortizationSystem
  onChange: (system: AmortizationSystem) => void
}

const options: { value: AmortizationSystem; title: string; description: string }[] = [
  { value: 'price', title: 'Tabela Price', description: 'Parcelas fixas' },
  { value: 'sac', title: 'SAC', description: 'Parcelas decrescentes' },
]

export function SystemSelector({ name, legend = 'Sistema de amortização', value, onChange }: SystemSelectorProps) {
  return (
    <fieldset className="fieldset">
      <legend>{legend}</legend>
      <div className="segmented">
        {options.map((option) => {
          const checked = option.value === value
          return (
            <label
              key={option.value}
              className={`segmented__option${checked ? ' segmented__option--checked' : ''}`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
              />
              <strong>{option.title}</strong>
              <span>{option.description}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
