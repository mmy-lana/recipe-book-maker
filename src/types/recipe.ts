// src/types/recipe.ts — the single domain contract. No ad-hoc recipe shapes anywhere else.

export const CATEGORIES = [
  'breakfast', 'quick-15', 'main', 'side', 'dessert', 'vegan', 'baking', 'drink',
] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  breakfast: 'Breakfast',
  'quick-15': 'Quick 15-Min',
  main: 'Main',
  side: 'Side',
  dessert: 'Dessert',
  vegan: 'Vegan',
  baking: 'Baking',
  drink: 'Drink',
}

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

/** One ingredient line. amount === null means "to taste" (never scaled). */
export interface Ingredient {
  id: string
  amount: number | null
  unit: string
  name: string
}

/** One instruction step, rendered as a numbered item. */
export interface RecipeStep {
  id: string
  text: string
}

/** Image reference. Both variants carry intrinsic pixel size for CLS-free masonry. */
export type RecipeImage =
  | { kind: 'inline'; dataUrl: string; width: number; height: number }   // demo SVG art
  | { kind: 'stored'; idbKey: string; width: number; height: number }    // user upload Blob in IDB

export interface Recipe {
  id: string
  title: string
  description: string
  category: Category
  tags: string[]
  cookTimeMinutes: number
  difficulty: Difficulty
  servings: number
  image?: RecipeImage
  ingredients: Ingredient[]
  steps: RecipeStep[]
  favorite: boolean
  createdAt: number   // epoch ms
  updatedAt: number   // epoch ms
}

/** Creator/edit form state (strings allowed; validated by lib/validation.ts). */
export interface RecipeDraft {
  title: string
  description: string
  category: Category
  tags: string[]
  cookTimeMinutes: string
  difficulty: Difficulty
  servings: string
  image?: RecipeImage
  ingredients: Ingredient[]
  steps: RecipeStep[]
}

/** JSON export envelope (schema-versioned; import accepts this or a bare Recipe[]). */
export interface RecipeBookExport {
  app: 'recipe-book-maker'
  schemaVersion: 1
  exportedAt: string        // ISO 8601
  recipes: Recipe[]         // all images materialized as { kind: 'inline', dataUrl }
}

export type StorageMode = 'idb' | 'local' | 'memory'

export const COMMON_UNITS = [
  '', 'g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'fl oz', 'oz', 'lb',
  'pc', 'slice', 'egg', 'clove', 'can', 'stick',
] as const
