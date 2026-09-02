import type { RecipeDraft } from '@/types/recipe'

export interface RecipeValidationErrors {
  title?: string
  cookTimeMinutes?: string
  servings?: string
  ingredients?: string
  steps?: string
}

/** Validate a creator/edit draft. Returns an empty object when valid. */
export function validateRecipeDraft(draft: RecipeDraft): RecipeValidationErrors {
  const errors: RecipeValidationErrors = {}

  if (!draft.title.trim()) {
    errors.title = 'Title is required.'
  } else if (draft.title.trim().length > 80) {
    errors.title = 'Title must be 80 characters or fewer.'
  }

  const cookTime = Number(draft.cookTimeMinutes)
  if (!Number.isInteger(cookTime) || cookTime < 1 || cookTime > 600) {
    errors.cookTimeMinutes = 'Cook time must be a whole number from 1 to 600 minutes.'
  }

  const servings = Number(draft.servings)
  if (!Number.isInteger(servings) || servings < 1 || servings > 50) {
    errors.servings = 'Servings must be a whole number from 1 to 50.'
  }

  if (!draft.ingredients.some((ingredient) => ingredient.name.trim())) {
    errors.ingredients = 'Add at least one ingredient with a name.'
  }

  if (!draft.steps.some((step) => step.text.trim())) {
    errors.steps = 'Add at least one direction step.'
  }

  return errors
}
