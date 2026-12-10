/** Arredonda um valor monetário para 2 casas decimais (centavos). */
export function roundCents(value: number): number {
  return Math.round((value + Number.EPSILON * Math.sign(value)) * 100) / 100
}

/** Converte reais para centavos inteiros, evitando erros de ponto flutuante nos cálculos. */
export function toCents(value: number): number {
  return Math.round((value + Number.EPSILON * Math.sign(value)) * 100)
}

/** Converte centavos inteiros para reais. */
export function fromCents(cents: number): number {
  return cents / 100
}
