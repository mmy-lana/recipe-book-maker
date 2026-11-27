import type { Recipe, RecipeBookExport } from '@/types/recipe'
import { isRecipe } from '@/lib/guards'
import { isoDateSlice } from '@/lib/format'

export interface ImportSummary {
  imported: number
  updated: number
  skipped: number
}

/**
 * Parses an import file: accepts either a full RecipeBookExport envelope or a
 * bare Recipe[] array. Invalid items are counted and skipped.
 */
export function parseImportPayload(rawText: string): {
  payload: RecipeBookExport | null
  skipped: number
  error: string | null
} {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return {
      payload: null,
      skipped: 0,
      error: 'Could not read that file. Check that it is a Recipe Book Maker JSON export.',
    }
  }

  const validRecipes: Recipe[] = []
  let skipped = 0

  if (isRecipeBookExport(parsed)) {
    for (const item of parsed.recipes) {
      if (isRecipe(item)) validRecipes.push(item)
      else skipped += 1
    }
    return { payload: { ...parsed, recipes: validRecipes }, skipped, error: null }
  }

  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      if (isRecipe(item)) validRecipes.push(item)
      else skipped += 1
    }
    if (validRecipes.length === 0 && skipped > 0) {
      return {
        payload: null,
        skipped,
        error: 'The file contains no valid recipes.',
      }
    }
    return {
      payload: {
        app: 'recipe-book-maker',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        recipes: validRecipes,
      },
      skipped,
      error: null,
    }
  }

  return {
    payload: null,
    skipped: 0,
    error: 'The file is not a Recipe Book Maker export. Choose a valid JSON file.',
  }
}

function isRecipeBookExport(value: unknown): value is RecipeBookExport {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    record.app === 'recipe-book-maker' &&
    record.schemaVersion === 1 &&
    Array.isArray(record.recipes)
  )
}

/** Trigger a browser download of the given JSON payload. */
export function downloadPayload(payload: RecipeBookExport): void {
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `recipe-book-maker-${isoDateSlice()}.json`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

/** Build a human-readable merge summary for import confirmations. */
export function describeImport(payload: RecipeBookExport, existingIds: Set<string>): string {
  let newCount = 0
  let updateCount = 0
  for (const recipe of payload.recipes) {
    if (existingIds.has(recipe.id)) updateCount += 1
    else newCount += 1
  }
  const total = payload.recipes.length
  const parts: string[] = [
    `${newCount} new recipe${newCount === 1 ? '' : 's'}`,
  ]
  if (updateCount > 0) {
    parts.push(
      updateCount === 1
        ? '1 will update an existing recipe'
        : `${updateCount} will update existing recipes`,
    )
  }
  return `Import ${total} recipe${total === 1 ? '' : 's'}? ${parts.join(', ')}.`
}
