// Exact fraction/scaling formatter — spec in PLAN Section 8.4.

export const NBSP = '\u00A0'

const THIRD = Math.round((1 / 3) * 1e9) / 1e9
const TWO_THIRDS = Math.round((2 / 3) * 1e9) / 1e9
const THREE_EIGHTHS = Math.round(0.375 * 1e9) / 1e9
const FIVE_EIGHTHS = Math.round(0.625 * 1e9) / 1e9
const SEVEN_EIGHTHS = Math.round(0.875 * 1e9) / 1e9

const FRACTION_MAP: Record<number, string> = {
  0.5: '½',
  [THIRD]: '⅓',
  [TWO_THIRDS]: '⅔',
  0.25: '¼',
  0.75: '¾',
  0.125: '⅛',
  [THREE_EIGHTHS]: '⅜',
  [FIVE_EIGHTHS]: '⅝',
  [SEVEN_EIGHTHS]: '⅞',
}

type UnitClass = 'spoon' | 'metric' | 'imperial' | 'count' | 'generic'

const EPSILON = 1e-6

function normalizeUnit(unit: string): string {
  return unit.trim().toLowerCase()
}

function unitClassOf(unit: string): UnitClass {
  const u = normalizeUnit(unit)
  if (['tsp', 'teaspoon', 'teaspoons', 'tbsp', 'tablespoon', 'tablespoons'].includes(u)) {
    return 'spoon'
  }
  if (['g', 'gram', 'grams', 'kg', 'ml', 'dl', 'l', 'cl'].includes(u)) {
    return 'metric'
  }
  if (['cup', 'cups', 'fl oz', 'oz', 'lb', 'lbs'].includes(u)) {
    return 'imperial'
  }
  if (['', 'pc', 'pcs', 'piece', 'pieces', 'slice', 'slices', 'egg', 'eggs', 'clove', 'cloves', 'can', 'cans', 'stick', 'sticks'].includes(u)) {
    return 'count'
  }
  return 'generic'
}

function nearestStep(value: number, step: number): number {
  return Math.round(value / step) * step
}

function numberFormatter(maximumFractionDigits: number): Intl.NumberFormat {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits })
}

function decimalString(value: number): string {
  // At most 2 decimal places, trailing zeros trimmed.
  const fixed = value.toFixed(2)
  const trimmed = fixed.replace(/\.?0+$/, '')
  return trimmed
}

function roundFraction(value: number): number {
  const eps = 1e-9
  const floored = Math.floor(value + eps)
  const frac = value - floored
  if (frac < eps) return floored
  if (frac > 1 - eps) return floored + 1
  const key = Math.round(frac * 1e9) / 1e9
  const symbol = FRACTION_MAP[key]
  if (symbol === undefined) {
    // Exact-but-unmapped fractions (e.g. 1/6) render as a trimmed decimal.
    return floored + Number(frac.toFixed(2))
  }
  return value
}

/**
 * Renders a non-metric quantity as a whole + unicode fraction ("1 ½") or a
 * trimmed decimal fallback. `value` is expected to already be a non-negative
 * number in the renderable range.
 */
function renderScalar(value: number, unitClass: Exclude<UnitClass, 'metric'>): string {
  const roundingStep: Record<Exclude<UnitClass, 'metric'>, number> = {
    count: 0.5,
    spoon: 0.125,
    imperial: 0.25,
    generic: 0.25,
  }

  // Exact-fraction check FIRST: denominators 2, 3, 4, 6, 8 keep the value verbatim.
  const exact = [2, 3, 4, 6, 8].some((denominator) => {
    const product = value * denominator
    return Math.abs(product - Math.round(product)) < EPSILON
  })

  let n = exact ? value : nearestStep(value, roundingStep[unitClass])
  n = roundFraction(n)

  const intPart = Math.floor(n)
  const fracPart = n - intPart
  const key = Math.round(fracPart * 1e9) / 1e9

  if (key <= 0) return numberFormatter(0).format(intPart)
  const symbol = FRACTION_MAP[key]
  if (symbol !== undefined) {
    return intPart > 0 ? `${numberFormatter(0).format(intPart)}${NBSP}${symbol}` : symbol
  }
  return decimalString(n)
}

/** Plain multiplication — rounding happens only in formatAmount. */
export function scaleAmount(amount: number, multiplier: number): number {
  return amount * multiplier
}

/**
 * Formats a single ingredient amount for display. Returns an empty string for
 * null/non-finite input (rendered elsewhere as "to taste", never scaled).
 */
export function formatAmount(amount: number | null | undefined, unit: string): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return ''
  const unitClass = unitClassOf(unit)

  if (unitClass === 'metric') {
    const abs = Math.abs(amount)
    if (abs < 10) {
      const rounded = nearestStep(amount, 0.5)
      return numberFormatter(1).format(rounded)
    }
    if (abs < 100) {
      return numberFormatter(0).format(Math.round(amount))
    }
    const rounded = nearestStep(amount, 5)
    return numberFormatter(0).format(rounded)
  }

  return renderScalar(amount, unitClass)
}
