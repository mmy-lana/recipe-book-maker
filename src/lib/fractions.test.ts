import { describe, expect, it } from 'vitest'
import { NBSP, formatAmount, scaleAmount } from './fractions'

/**
 * Regression tests for the servings-scaling math (PLAN §8.4 worked examples).
 * Scaling pipeline: scaleAmount (plain multiply) -> formatAmount (display rounding).
 */

describe('scaleAmount', () => {
  it('multiplies plainly, rounding happens only in formatAmount', () => {
    expect(scaleAmount(2, 1.5)).toBe(3) // INFO-002 scenario: 1.5x "2 eggs" = 3 eggs
    expect(scaleAmount(1.5, 2)).toBe(3)
    expect(scaleAmount(1 / 3, 2)).toBeCloseTo(2 / 3, 15)
    expect(scaleAmount(250, 2)).toBe(500)
  })

  it('is commutative for the multiplier', () => {
    expect(scaleAmount(4, 0.5)).toBe(scaleAmount(0.5, 4))
    expect(scaleAmount(4, 0.5)).toBe(2)
  })
})

describe('formatAmount — PLAN §8.4 worked examples', () => {
  it('1.5 cups x2 -> "3"', () => {
    expect(formatAmount(scaleAmount(1.5, 2), 'cups')).toBe('3')
  })

  it('0.25 tsp x2 -> "½"', () => {
    expect(formatAmount(scaleAmount(0.25, 2), 'tsp')).toBe('½')
  })

  it('1/3 tsp x2 -> "⅔"', () => {
    expect(formatAmount(scaleAmount(1 / 3, 2), 'tsp')).toBe('⅔')
  })

  it('1/3 tsp x4 -> "1 ⅓" (whole + NBSP + fraction)', () => {
    expect(formatAmount(scaleAmount(1 / 3, 4), 'tsp')).toBe(`1${NBSP}⅓`)
  })

  it('250 g x2 -> "500" ("500 g" with the unit rendered separately)', () => {
    expect(formatAmount(scaleAmount(250, 2), 'g')).toBe('500')
  })

  it('175 g x2 -> "350" (nearest 5 g for large metric)', () => {
    expect(formatAmount(scaleAmount(175, 2), 'g')).toBe('350')
  })

  it('2 eggs x4 -> "8"', () => {
    expect(formatAmount(scaleAmount(2, 4), 'eggs')).toBe('8')
  })

  it('thousands via Intl.NumberFormat ("2,000")', () => {
    expect(formatAmount(scaleAmount(1000, 2), 'g')).toBe('2,000')
    expect(formatAmount(2500, 'ml')).toBe('2,500')
  })
})

describe('formatAmount — unit classes and rounding steps', () => {
  it('metric < 10 rounds to nearest 0.5', () => {
    expect(formatAmount(1.4, 'g')).toBe('1.5')
    expect(formatAmount(2.24, 'ml')).toBe('2')
  })

  it('metric 10–100 rounds to whole', () => {
    expect(formatAmount(34.4, 'g')).toBe('34')
  })

  it('metric >= 100 rounds to nearest 5', () => {
    expect(formatAmount(352, 'g')).toBe('350')
  })

  it('spoon amounts keep eighths (1/8 tsp steps)', () => {
    expect(formatAmount(0.375, 'tsp')).toBe('⅜')
    expect(formatAmount(1.125, 'tbsp')).toBe(`1${NBSP}⅛`)
  })

  it('imperial rounds to nearest 1/4', () => {
    expect(formatAmount(0.26, 'cups')).toBe('¼')
  })

  it('count units round to nearest 1/2', () => {
    expect(formatAmount(1.5, 'eggs')).toBe(`1${NBSP}½`)
    expect(formatAmount(2, 'eggs')).toBe('2')
  })

  it('exact-but-unmapped fractions (1/6) render as trimmed decimals', () => {
    expect(formatAmount(1 / 6, 'tsp')).toBe('0.17')
    expect(formatAmount(5 / 6, 'tsp')).toBe('0.83')
  })
})

describe('formatAmount — "to taste" and invalid input', () => {
  it('returns empty string for null / undefined / non-finite', () => {
    expect(formatAmount(null, 'tsp')).toBe('')
    expect(formatAmount(undefined, 'g')).toBe('')
    expect(formatAmount(Number.NaN, 'cups')).toBe('')
    expect(formatAmount(Number.POSITIVE_INFINITY, 'g')).toBe('')
  })

  it('"to taste" rows are never scaled (amount stays null)', () => {
    const amount: number | null = null
    expect(formatAmount(amount, 'tsp')).toBe('')
  })
})

describe('formatAmount — normalized unit spellings', () => {
  it('matches units case-insensitively with surrounding whitespace', () => {
    expect(formatAmount(250, ' G ')).toBe('250')
    expect(formatAmount(0.5, 'TSP')).toBe('½')
  })
})
