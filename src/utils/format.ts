const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const brlCompact = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** Formata um número como moeda brasileira: 1234.5 -> "R$ 1.234,50". */
export function formatBRL(value: number): string {
  return brl.format(value)
}

/** Formata valores grandes de forma compacta para eixos de gráficos: 1500000 -> "R$ 1,5 mi". */
export function formatBRLCompact(value: number): string {
  return brlCompact.format(value)
}

/** Formata uma fração como percentual pt-BR: 0.0199 -> "1,99%". */
export function formatPercent(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits,
  }).format(value)
}

/**
 * Converte um texto digitado no padrão brasileiro em número.
 * Aceita "1.234,56", "1234,56", "1234.56", "R$ 1.234,56" e "10.000".
 * Retorna null se não for um número válido.
 */
export function parseBRNumber(raw: string): number | null {
  let text = raw.replace(/R\$/gi, '').replace(/\s|\u00a0/g, '').trim()
  if (text === '') return null
  if (!/^-?[\d.,]+$/.test(text)) return null

  const hasComma = text.includes(',')
  const hasDot = text.includes('.')

  if (hasComma && hasDot) {
    // O último separador é o decimal.
    if (text.lastIndexOf(',') > text.lastIndexOf('.')) {
      text = text.replace(/\./g, '').replace(',', '.')
    } else {
      text = text.replace(/,/g, '')
    }
  } else if (hasComma) {
    if ((text.match(/,/g) ?? []).length > 1) return null
    text = text.replace(',', '.')
  } else if (hasDot) {
    const parts = text.split('.')
    // "10.000" ou "1.234.567": pontos como separador de milhar.
    const thousands = parts.length > 2 || (parts.length === 2 && parts[1].length === 3 && parts[0].length > 0)
    if (thousands) text = parts.join('')
  }

  const value = Number(text)
  return Number.isFinite(value) ? value : null
}

/** Formata um número para exibição em campo de texto no padrão pt-BR (sem símbolo). */
export function formatNumberBR(value: number, fractionDigits = 2): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)
}
