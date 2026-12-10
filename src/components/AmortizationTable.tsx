import { useMemo, useState } from 'react'
import type { AmortizationRow } from '../types/loan'
import { scheduleToCsv } from '../utils/csv'
import { formatBRL } from '../utils/format'

interface AmortizationTableProps {
  schedule: AmortizationRow[]
  caption?: string
}

const PAGE_SIZE = 12

export function AmortizationTable({ schedule, caption = 'Tabela de amortização' }: AmortizationTableProps) {
  const [showAll, setShowAll] = useState(false)
  const rows = useMemo(() => (showAll ? schedule : schedule.slice(0, PAGE_SIZE)), [schedule, showAll])

  function downloadCsv() {
    const blob = new Blob(['\uFEFF' + scheduleToCsv(schedule)], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'tabela-amortizacao.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="card" aria-labelledby="amortization-title">
      <div className="table-toolbar">
        <div>
          <h2 id="amortization-title" className="card__title">
            {caption}
          </h2>
          <p className="card__description">{schedule.length} parcelas</p>
        </div>
        <button type="button" className="button button--ghost" onClick={downloadCsv}>
          Exportar CSV
        </button>
      </div>
      <div className="table-wrapper" tabIndex={0} role="region" aria-label={caption}>
        <table>
          <thead>
            <tr>
              <th scope="col" className="col-period">
                Nº
              </th>
              <th scope="col">Saldo inicial</th>
              <th scope="col">Prestação</th>
              <th scope="col">Juros</th>
              <th scope="col">Amortização</th>
              <th scope="col">Saldo devedor</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.period}>
                <td className="col-period">{row.period}</td>
                <td>{formatBRL(row.openingBalance)}</td>
                <td>{formatBRL(row.installment)}</td>
                <td>{formatBRL(row.interest)}</td>
                <td>{formatBRL(row.amortization)}</td>
                <td>{formatBRL(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {schedule.length > PAGE_SIZE && (
        <p className="table-note">
          <button
            type="button"
            className="button button--ghost"
            onClick={() => setShowAll((prev) => !prev)}
            aria-expanded={showAll}
          >
            {showAll ? 'Mostrar apenas as 12 primeiras' : `Mostrar todas as ${schedule.length} parcelas`}
          </button>
        </p>
      )}
    </section>
  )
}
