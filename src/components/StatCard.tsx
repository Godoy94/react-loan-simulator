interface StatCardProps {
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'primary' | 'success' | 'danger'
}

export function StatCard({ label, value, hint, tone = 'default' }: StatCardProps) {
  return (
    <div className={`stat${tone !== 'default' ? ` stat--${tone}` : ''}`}>
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
      {hint && <span className="stat__hint">{hint}</span>}
    </div>
  )
}
