/**
 * Calcula um limite superior "redondo" para o eixo Y, com cerca de 5 divisões,
 * evitando que o gráfico ultrapasse muito o maior valor da série.
 */
export function niceAxisMax(maxValue: number, divisions = 5): number {
  if (!Number.isFinite(maxValue) || maxValue <= 0) return 1
  const rawStep = maxValue / divisions
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)))
  const normalized = rawStep / magnitude
  const niceNormalized = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10
  const step = niceNormalized * magnitude
  return Math.ceil(maxValue / step - 1e-9) * step
}
