import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import type { Recipe, RecipeImage } from '@/types/recipe'
import { useRecipeStore } from './recipeStore'

/**
 * Resolves a recipe's image reference to a renderable URL.
 * - Inline demo art is used directly.
 * - Stored (user upload) blobs are loaded from IndexedDB once and turned into
 *   object URLs that are cached and revoked automatically on change/unmount.
 * This is the only place object URLs are created.
 */
const objectUrlCache = new Map<string, string>()

function revokeFor(recipeId: string): void {
  const url = objectUrlCache.get(recipeId)
  if (url) {
    URL.revokeObjectURL(url)
    objectUrlCache.delete(recipeId)
  }
}

export function useRecipeImage(recipe: Ref<Recipe | null>): { imageSrc: Ref<string | null> } {
  const recipeStore = useRecipeStore()
  const imageSrc = ref<string | null>(null)

  let cancelled = false

  async function resolve(): Promise<void> {
    const current = recipe.value
    if (!current) {
      imageSrc.value = null
      return
    }
    const image: RecipeImage | undefined = current.image
    if (!image) {
      imageSrc.value = null
      return
    }
    if (image.kind === 'inline') {
      imageSrc.value = image.dataUrl
      return
    }
    // Stored blob — use the cached object URL if present.
    const cached = objectUrlCache.get(current.id)
    if (cached) {
      imageSrc.value = cached
      return
    }
    const blob = await recipeStore.loadImageBlob(current.id)
    if (cancelled) return
    if (!blob) {
      imageSrc.value = null
      return
    }
    const url = URL.createObjectURL(blob)
    objectUrlCache.set(current.id, url)
    imageSrc.value = url
  }

  watch(recipe, resolve, { immediate: true })

  onBeforeUnmount(() => {
    cancelled = true
    if (recipe.value) revokeFor(recipe.value.id)
  })

  return { imageSrc }
}

/** Revoke any cached object URL for a recipe (call on delete). */
export function releaseRecipeImage(recipeId: string): void {
  revokeFor(recipeId)
}
