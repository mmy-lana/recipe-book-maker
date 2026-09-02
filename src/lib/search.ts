import { CATEGORY_LABELS, type Recipe } from '@/types/recipe'

/** Normalize text for accent-insensitive, case-insensitive substring matching. */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Build the pre-normalized search haystack for a single recipe. */
export function buildHaystack(recipe: Recipe): string {
  const parts: string[] = [recipe.title, recipe.description, CATEGORY_LABELS[recipe.category], ...recipe.tags]
  for (const ingredient of recipe.ingredients) {
    parts.push(`${ingredient.amount ?? ''} ${ingredient.unit} ${ingredient.name}`)
  }
  return normalizeText(parts.join(' '))
}

export interface RecipeFilter {
  query: string
  category: string // 'all' or a Category
  tags: string[]
  favoritesOnly: boolean
}

/**
 * A recipe matches when every active filter is satisfied (AND semantics).
 * Query tokens (whitespace-split) must each be a substring of the haystack.
 */
export function matchesFilter(recipe: Recipe, haystack: string, filter: RecipeFilter): boolean {
  if (filter.favoritesOnly && !recipe.favorite) return false
  if (filter.category !== 'all' && recipe.category !== filter.category) return false
  if (filter.tags.length > 0 && !filter.tags.every((tag) => recipe.tags.includes(tag))) return false
  const tokens = filter.query.split(/\s+/).filter(Boolean)
  return tokens.every((token) => haystack.includes(normalizeText(token)))
}
