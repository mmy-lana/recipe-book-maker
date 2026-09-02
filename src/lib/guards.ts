import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type Ingredient,
  type Recipe,
  type RecipeStep,
} from '@/types/recipe'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isIngredient(value: unknown): value is Ingredient {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string') return false
  if (!(value.amount === null || (typeof value.amount === 'number' && Number.isFinite(value.amount)))) {
    return false
  }
  return typeof value.unit === 'string' && typeof value.name === 'string'
}

function isStep(value: unknown): value is RecipeStep {
  return isRecord(value) && typeof value.id === 'string' && typeof value.text === 'string'
}

/**
 * Type guard for a full Recipe. Used to validate imported JSON so malformed
 * items are skipped rather than crashing the app.
 */
export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string') return false
  if (typeof value.title !== 'string') return false
  if (typeof value.description !== 'string') return false
  if (!isCategory(value.category)) return false
  if (!isStringArray(value.tags)) return false
  if (typeof value.cookTimeMinutes !== 'number' || !Number.isFinite(value.cookTimeMinutes)) return false
  if (!isDifficulty(value.difficulty)) return false
  if (typeof value.servings !== 'number' || !Number.isFinite(value.servings)) return false
  if (value.image !== undefined && !isRecipeImage(value.image)) return false
  if (!Array.isArray(value.ingredients) || !value.ingredients.every(isIngredient)) return false
  if (!Array.isArray(value.steps) || !value.steps.every(isStep)) return false
  if (typeof value.favorite !== 'boolean') return false
  if (typeof value.createdAt !== 'number') return false
  if (typeof value.updatedAt !== 'number') return false
  return true
}

function isRecipeImage(value: unknown): boolean {
  if (!isRecord(value)) return false
  const kind = value.kind
  if (kind === 'inline') {
    return (
      typeof value.dataUrl === 'string' &&
      typeof value.width === 'number' &&
      typeof value.height === 'number'
    )
  }
  if (kind === 'stored') {
    return (
      typeof value.idbKey === 'string' &&
      typeof value.width === 'number' &&
      typeof value.height === 'number'
    )
  }
  return false
}
