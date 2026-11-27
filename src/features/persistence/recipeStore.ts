import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Recipe, RecipeBookExport, RecipeDraft, StorageMode } from '@/types/recipe'
import { createId } from '@/lib/ids'
import { buildHaystack, matchesFilter, type RecipeFilter } from '@/lib/search'
import {
  detectStorageMode,
  hasSeeded,
  loadRecipes,
  markSeeded,
  saveRecipes,
} from './idb'
import { deleteImage, getImage, putImage } from './imageStore'
import { useUiStore } from './uiStore'

interface TagAggregate {
  tag: string
  count: number
}

export const useRecipeStore = defineStore('recipe', () => {
  const recipes = ref<Recipe[]>([])
  const hydrated = ref(false)
  const storageMode = ref<StorageMode>('memory')

  const ui = useUiStore()

  // --- Getters --------------------------------------------------------------

  const sorted = computed(() =>
    [...recipes.value].sort((a, b) => b.updatedAt - a.updatedAt),
  )

  const byId = computed(() => {
    const map = new Map<string, Recipe>()
    for (const recipe of recipes.value) map.set(recipe.id, recipe)
    return map
  })

  const favorites = computed(() => recipes.value.filter((recipe) => recipe.favorite))

  const allTags = computed<TagAggregate[]>(() => {
    const counts = new Map<string, number>()
    for (const recipe of recipes.value) {
      for (const tag of recipe.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1)
      }
    }
    return [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
  })

  // Memoized haystacks — recomputed only when the recipes collection changes.
  const haystacks = computed(() => {
    const map = new Map<string, string>()
    for (const recipe of recipes.value) map.set(recipe.id, buildHaystack(recipe))
    return map
  })

  function filtered(filter: RecipeFilter): Recipe[] {
    return sorted.value.filter((recipe) => {
      const haystack = haystacks.value.get(recipe.id) ?? ''
      return matchesFilter(recipe, haystack, filter)
    })
  }

  // --- Persistence ----------------------------------------------------------

  function schedulePersist(): void {
    // Debounce handle deliberately not retained: the timer is fire-and-forget
    // and nothing reads the handle (no cancellation path exists).
    window.setTimeout(() => {
      void persistNow()
    }, 200)
  }

  async function persistNow(): Promise<void> {
    try {
      await saveRecipes(storageMode.value, recipes.value)
    } catch {
      if (storageMode.value === 'idb') {
        storageMode.value = 'local'
        ui.pushToast(
          'error',
          'IndexedDB became unavailable. Images are disabled and recipes now use backup storage.',
        )
        schedulePersist()
      } else if (storageMode.value === 'local') {
        storageMode.value = 'memory'
        ui.pushToast('error', 'Storage is blocked — recipes will not survive closing this tab.')
      }
    }
  }

  // --- Actions --------------------------------------------------------------

  async function hydrate(): Promise<void> {
    const mode = await detectStorageMode()
    storageMode.value = mode

    if (mode === 'memory') {
      ui.pushToast('error', 'Storage is blocked — recipes will not survive closing this tab.')
    } else if (mode === 'local') {
      ui.pushToast(
        'info',
        'Images are disabled because this browser blocked IndexedDB. Typographic covers will be shown.',
      )
    }

    if (mode !== 'memory') {
      const stored = await loadRecipes(mode)
      if (stored && stored.length > 0) {
        recipes.value = stored
        hydrated.value = true
        return
      }
      const seeded = await hasSeeded(mode)
      if (seeded) {
        // seeded marker exists but the list is empty — treat as fresh seed
        recipes.value = []
        hydrated.value = true
        return
      }
      // first run — seed demo data
      const { DEMO_RECIPES } = await import('@/features/demo/demoRecipes')
      recipes.value = [...DEMO_RECIPES]
      await markSeeded(mode)
      try {
        await saveRecipes(mode, recipes.value)
      } catch {
        // fall through; in-memory app remains usable
      }
    } else {
      const { DEMO_RECIPES } = await import('@/features/demo/demoRecipes')
      recipes.value = [...DEMO_RECIPES]
    }

    hydrated.value = true
  }

  async function create(draft: RecipeDraft, imageBlob?: Blob | null): Promise<Recipe> {
    const now = Date.now()
    const id = createId()
    const image: Recipe['image'] = draft.image
      ? { ...draft.image, ...(draft.image.kind === 'stored' ? { idbKey: id } : {}) }
      : undefined
    const recipe: Recipe = {
      id,
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      tags: [...draft.tags],
      cookTimeMinutes: Number(draft.cookTimeMinutes),
      difficulty: draft.difficulty,
      servings: Number(draft.servings),
      image,
      ingredients: draft.ingredients.map((ingredient) => ({ ...ingredient })),
      steps: draft.steps.map((step) => ({ ...step })),
      favorite: false,
      createdAt: now,
      updatedAt: now,
    }
    if (imageBlob && image?.kind === 'stored') {
      await storeImageBlob(id, imageBlob)
    }
    recipes.value = [recipe, ...recipes.value]
    schedulePersist()
    return recipe
  }

  function update(id: string, patch: Partial<Recipe>): void {
    const index = recipes.value.findIndex((recipe) => recipe.id === id)
    if (index === -1) return
    const current = recipes.value[index]
    recipes.value = recipes.value.map((recipe, i) =>
      i === index ? { ...current, ...patch, id, updatedAt: Date.now() } : recipe,
    )
    schedulePersist()
  }

  async function updateFromDraft(id: string, draft: RecipeDraft, imageBlob?: Blob | null): Promise<void> {
    const image: Recipe['image'] = draft.image
      ? { ...draft.image, ...(draft.image.kind === 'stored' ? { idbKey: id } : {}) }
      : undefined
    if (imageBlob && image?.kind === 'stored') {
      await storeImageBlob(id, imageBlob)
    }
    update(id, {
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      tags: [...draft.tags],
      cookTimeMinutes: Number(draft.cookTimeMinutes),
      difficulty: draft.difficulty,
      servings: Number(draft.servings),
      image,
      ingredients: draft.ingredients.map((ingredient) => ({ ...ingredient })),
      steps: draft.steps.map((step) => ({ ...step })),
    })
  }

  function remove(id: string): void {
    recipes.value = recipes.value.filter((recipe) => recipe.id !== id)
    void deleteImage(storageMode.value, id)
    schedulePersist()
  }

  function toggleFavorite(id: string): void {
    const recipe = byId.value.get(id)
    if (!recipe) return
    update(id, { favorite: !recipe.favorite })
  }

  // --- Images ---------------------------------------------------------------

  async function storeImageBlob(recipeId: string, blob: Blob): Promise<void> {
    await putImage(storageMode.value, recipeId, blob)
  }

  async function loadImageBlob(recipeId: string): Promise<Blob | null> {
    return getImage(storageMode.value, recipeId)
  }

  // --- Export / Import ------------------------------------------------------

  async function exportPayload(): Promise<RecipeBookExport> {
    const materialized: Recipe[] = []
    for (const recipe of recipes.value) {
      const copy: Recipe = { ...recipe }
      if (copy.image?.kind === 'stored') {
        const blob = await getImage(storageMode.value, copy.id)
        if (blob) {
          const dataUrl = await blobToDataUrlLocal(blob)
          copy.image = {
            kind: 'inline',
            dataUrl,
            width: copy.image.width,
            height: copy.image.height,
          }
        } else {
          copy.image = undefined
        }
      }
      materialized.push(copy)
    }
    return {
      app: 'recipe-book-maker',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      recipes: materialized,
    }
  }

  async function importFromPayload(payload: RecipeBookExport): Promise<{ imported: number; updated: number }> {
    let imported = 0
    let updated = 0
    const existing = new Set(recipes.value.map((recipe) => recipe.id))
    const additions: Recipe[] = []

    for (const incoming of payload.recipes) {
      let recipe: Recipe = { ...incoming }
      if (recipe.image?.kind === 'inline') {
        try {
          const blob = dataUrlToBlobLocal(recipe.image.dataUrl)
          await putImage(storageMode.value, recipe.id, blob)
          recipe = {
            ...recipe,
            image: {
              kind: 'stored',
              idbKey: recipe.id,
              width: recipe.image.width,
              height: recipe.image.height,
            },
          }
        } catch {
          recipe = { ...recipe, image: undefined }
        }
      }
      if (existing.has(recipe.id)) {
        update(recipe.id, recipe)
        updated += 1
      } else {
        additions.push(recipe)
        imported += 1
      }
    }

    if (additions.length > 0) {
      recipes.value = [...recipes.value, ...additions]
    }
    schedulePersist()
    return { imported, updated }
  }

  return {
    recipes,
    hydrated,
    storageMode,
    sorted,
    byId,
    favorites,
    allTags,
    filtered,
    hydrate,
    create,
    update,
    updateFromDraft,
    remove,
    toggleFavorite,
    storeImageBlob,
    loadImageBlob,
    exportPayload,
    importFromPayload,
  }
})

// Local helpers (kept here to avoid a circular import with imageStore).
function blobToDataUrlLocal(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

function dataUrlToBlobLocal(dataUrl: string): Blob {
  const [meta, base64] = dataUrl.split(',')
  const mime = meta.match(/data:(.*?);/)?.[1] ?? 'image/png'
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new Blob([bytes], { type: mime })
}
