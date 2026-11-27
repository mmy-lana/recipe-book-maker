import { get, set, del } from 'idb-keyval'
import type { Recipe, StorageMode } from '@/types/recipe'

export const RECIPES_KEY = 'rbm:recipes'
export const SEEDED_KEY = 'rbm:seeded'

export function imageKey(recipeId: string): string {
  return `rbm:image:${recipeId}`
}

/**
 * Probes storage availability and returns the usable mode: 'idb' when
 * IndexedDB works, 'local' when only localStorage does (images disabled),
 * or 'memory' when both are blocked (recipes do not persist).
 */
export async function detectStorageMode(): Promise<StorageMode> {
  const probeKey = `rbm:probe:${Date.now()}`
  try {
    await set(probeKey, 'probe')
    await get(probeKey)
    await del(probeKey)
    return 'idb'
  } catch {
    try {
      localStorage.setItem(probeKey, 'probe')
      localStorage.removeItem(probeKey)
      return 'local'
    } catch {
      return 'memory'
    }
  }
}

/** Persist a full recipe list to the current storage backend. */
export async function saveRecipes(mode: StorageMode, recipes: Recipe[]): Promise<void> {
  if (mode === 'idb') {
    // `recipes` comes from a Vue ref, so nested values are reactive proxies
    // that the structured-clone algorithm rejects (DataCloneError). Recipe
    // data is JSON-safe by design, so persist a plain deep copy.
    await set(RECIPES_KEY, JSON.parse(JSON.stringify(recipes)) as Recipe[])
    return
  }
  if (mode === 'local') {
    try {
      localStorage.setItem(RECIPES_KEY, JSON.stringify(recipes))
    } catch {
      throw new Error('localStorage write failed')
    }
    return
  }
  throw new Error('memory mode cannot persist')
}

/** Load the recipe list from the current storage backend. */
export async function loadRecipes(mode: StorageMode): Promise<Recipe[] | null> {
  if (mode === 'idb') {
    const stored = await get<Recipe[]>(RECIPES_KEY)
    return stored ?? null
  }
  if (mode === 'local') {
    try {
      const raw = localStorage.getItem(RECIPES_KEY)
      return raw ? (JSON.parse(raw) as Recipe[]) : null
    } catch {
      return null
    }
  }
  return null
}

export async function hasSeeded(mode: StorageMode): Promise<boolean> {
  if (mode === 'idb') {
    const stored = await get<string>(SEEDED_KEY)
    return stored === '1'
  }
  if (mode === 'local') {
    return localStorage.getItem(SEEDED_KEY) === '1'
  }
  return false
}

export async function markSeeded(mode: StorageMode): Promise<void> {
  if (mode === 'idb') {
    await set(SEEDED_KEY, '1')
  } else if (mode === 'local') {
    try {
      localStorage.setItem(SEEDED_KEY, '1')
    } catch {
      // best-effort; not fatal
    }
  }
}
