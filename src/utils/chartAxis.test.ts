import { describe, expect, it } from 'vitest'
import { niceAxisMax } from './chartAxis'

describe('niceAxisMax', () => {
  it.each([
    [50000, 50000],
    [12000, 12500],
    [7800, 8000],
    [1, 1],
    [0, 1],
  ])('para %d retorna %d', (input, expected) => {
    expect(niceAxisMax(input)).toBe(expected)
  })
})
