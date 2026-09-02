<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router'
import { BookHeart, RefreshCw } from 'lucide-vue-next'
import type { Recipe } from '@/types/recipe'
import { DEMO_RECIPES } from '@/features/demo/demoRecipes'
import { useRecipeStore } from '@/features/persistence/recipeStore'
import { useFilterStore } from '@/features/persistence/filterStore'
import { useUiStore } from '@/features/persistence/uiStore'
import { useFilterUrlSync } from '@/features/feed/composables/useFilterUrlSync'
import { useRecipeImage, releaseRecipeImage, resolveRecipeImageUrl } from '@/features/persistence/useRecipeImage'
import {
  describeImport,
  downloadPayload,
  parseImportPayload,
} from '@/features/persistence/exportImport'
import FilterBar from '@/features/feed/components/FilterBar.vue'
import type { CategoryFilter } from '@/features/feed/components/CategoryPills.vue'
import RecipeGrid from '@/features/feed/components/RecipeGrid.vue'
import RecipeLightbox from '@/features/detail/components/RecipeLightbox.vue'
import SkeletonCard from '@/components/molecules/SkeletonCard.vue'
import EmptyState from '@/components/molecules/EmptyState.vue'
import ConfirmDialog from '@/components/molecules/ConfirmDialog.vue'
import ToastHost from '@/components/molecules/ToastHost.vue'

useFilterUrlSync()

const recipeStore = useRecipeStore()
const filterStore = useFilterStore()
const uiStore = useUiStore()
const route = useRoute()
const router = useRouter()

// Skeleton aspects for the hydration state.
const SKELETON_ASPECTS = ['aspect-[4/5]', 'aspect-square', 'aspect-[3/4]', 'aspect-[4/5]', 'aspect-square', 'aspect-[4/5]', 'aspect-[3/4]', 'aspect-square']

const visibleRecipes = computed(() =>
  recipeStore.filtered({
    query: filterStore.query,
    category: filterStore.category,
    tags: filterStore.tags,
    favoritesOnly: filterStore.favoritesOnly,
  }),
)

const categoryFilter = computed<CategoryFilter>(() => {
  const value = filterStore.category as CategoryFilter
  return value === 'all' ||
    ['breakfast', 'quick-15', 'main', 'side', 'dessert', 'vegan', 'baking', 'drink'].includes(value)
    ? value
    : 'all'
})

// Map recipe id -> resolved image src.
const activeRecipeRef = computed(() => {
  const id = uiStore.activeRecipeId
  if (!id) return null
  return recipeStore.byId.get(id) ?? null
})
const { imageSrc: lightboxImage } = useRecipeImage(activeRecipeRef)

// Per-card image srcs. Use a small reactive map refreshed when recipes change.
const cardImages = ref<Record<string, string | null>>({})
watch(
  () => recipeStore.recipes,
  async () => {
    const map: Record<string, string | null> = {}
    for (const recipe of recipeStore.recipes) {
      map[recipe.id] = await resolveRecipeImageUrl(recipe, (id) =>
        recipeStore.loadImageBlob(id),
      )
    }
    cardImages.value = map
  },
  { immediate: true },
)

// Lightbox URL sync (query param `recipe`).
watch(
  () => uiStore.activeRecipeId,
  (id) => {
    const query = { ...route.query }
    if (id) query.recipe = id
    else delete query.recipe
    void router.replace({ query })
  },
)

function syncFromRouteQuery(): void {
  const id = typeof route.query.recipe === 'string' ? route.query.recipe : null
  if (id && recipeStore.byId.get(id)) {
    uiStore.openRecipe(id)
  } else {
    uiStore.closeRecipe()
  }
}

onBeforeRouteUpdate(() => {
  syncFromRouteQuery()
})
syncFromRouteQuery()

function openRecipe(recipe: Recipe): void {
  uiStore.openRecipe(recipe.id)
}

function closeLightbox(): void {
  uiStore.closeRecipe()
}

function toggleFavorite(recipe: Recipe): void {
  recipeStore.toggleFavorite(recipe.id)
}

function goEdit(recipe: Recipe): void {
  uiStore.closeRecipe()
  void router.push({ name: 'edit', params: { id: recipe.id } })
}

function requestDelete(recipe: Recipe): void {
  uiStore.askConfirm({
    title: 'Delete Recipe?',
    body: `"${recipe.title}" will be permanently deleted. This cannot be undone.`,
    confirmLabel: 'Delete Recipe',
    tone: 'danger',
    onConfirm: () => {
      recipeStore.remove(recipe.id)
      releaseRecipeImage(recipe.id)
      if (uiStore.activeRecipeId === recipe.id) uiStore.closeRecipe()
      uiStore.pushToast('success', 'Recipe deleted.')
    },
  })
}

// Export / import handlers.
async function handleExport(): Promise<void> {
  const payload = await recipeStore.exportPayload()
  downloadPayload(payload)
  uiStore.pushToast(
    'success',
    `Exported ${payload.recipes.length} recipe${payload.recipes.length === 1 ? '' : 's'}.`,
  )
}

function handleImportFile(file: File): void {
  const reader = new FileReader()
  reader.onload = () => {
    const text = String(reader.result ?? '')
    const { payload, skipped, error } = parseImportPayload(text)
    if (error || !payload) {
      uiStore.pushToast('error', error ?? 'Could not read that file.')
      return
    }
    const existingIds = new Set(recipeStore.recipes.map((recipe) => recipe.id))
    const summary = describeImport(payload, existingIds)
    uiStore.askConfirm({
      title: 'Import Recipes?',
      body: `${summary}${skipped > 0 ? ` ${skipped} invalid entr${skipped === 1 ? 'y' : 'ies'} skipped.` : ''}`,
      confirmLabel: 'Import',
      tone: 'default',
      onConfirm: async () => {
        const { imported, updated } = await recipeStore.importFromPayload(payload)
        uiStore.pushToast(
          'success',
          `Imported ${imported}, updated ${updated}${skipped > 0 ? `, skipped ${skipped} invalid` : ''}.`,
        )
      },
    })
  }
  reader.readAsText(file)
}

function loadDemoRecipes(): void {
  for (const recipe of DEMO_RECIPES) {
    if (!recipeStore.byId.get(recipe.id)) {
      recipeStore.recipes.push(recipe)
    }
  }
  recipeStore.recipes = [...recipeStore.recipes]
  uiStore.pushToast('success', 'Demo recipes loaded.')
}

function printRecipe(): void {
  window.print()
}

const hasAnyRecipes = computed(() => recipeStore.recipes.length > 0)
</script>

<template>
  <div class="mx-auto max-w-7xl px-3 py-6 sm:px-4 md:px-6">
    <div class="flex flex-col gap-4">
      <div class="flex items-end justify-between gap-3">
        <div>
          <h1 class="font-display text-2xl text-stone-900 sm:text-3xl dark:text-zinc-100">
            Recipe Book
          </h1>
          <h2 class="sr-only">Recipes</h2>
        </div>
      </div>

      <FilterBar
        :query="filterStore.query"
        :category="categoryFilter"
        :selected-tags="filterStore.tags"
        :available-tags="recipeStore.allTags"
        :favorites-only="filterStore.favoritesOnly"
        :result-count="visibleRecipes.length"
        :has-active-filters="filterStore.hasActiveFilters"
        @update:query="(value) => filterStore.setQuery(value)"
        @update:category="(value) => filterStore.setCategory(value)"
        @update:favorites="(value) => filterStore.setFavoritesOnly(value)"
        @toggle-tag="(tag) => filterStore.toggleTag(tag)"
        @clear-filters="filterStore.clearFilters()"
      />
    </div>

    <div class="mt-6">
      <!-- Hydration skeletons -->
      <div
        v-if="!recipeStore.hydrated"
        class="columns-1 gap-4 sm:columns-2 md:columns-3 lg:columns-4 md:gap-6"
        aria-busy="true"
      >
        <SkeletonCard
          v-for="(aspect, index) in SKELETON_ASPECTS"
          :key="index"
          :aspect="aspect"
        />
        <span class="sr-only">Loading…</span>
      </div>

      <!-- Zero recipes (never seeded / all deleted) -->
      <EmptyState
        v-else-if="!hasAnyRecipes"
        :icon="BookHeart"
        title="Add your first recipe"
        body="Create a recipe from scratch or load the demo collection to explore the book."
        primary-label="New Recipe"
        secondary-label="Load Demo Recipes"
        @primary="router.push({ name: 'create' })"
        @secondary="loadDemoRecipes"
      />

      <!-- Zero matches for the active filters -->
      <EmptyState
        v-else-if="visibleRecipes.length === 0"
        :icon="RefreshCw"
        title="No recipes match"
        body="Try clearing your filters or searching with different terms."
        primary-label="Clear Filters"
        @primary="filterStore.clearFilters()"
      />

      <!-- The feed -->
      <RecipeGrid
        v-else
        :recipes="visibleRecipes"
        :image-srcs="cardImages"
        @open="openRecipe"
        @toggle-favorite="toggleFavorite"
        @edit="goEdit"
        @delete="requestDelete"
      />
    </div>

    <!-- Detail lightbox -->
    <RecipeLightbox
      v-if="activeRecipeRef"
      :recipe="activeRecipeRef"
      :image-src="lightboxImage"
      @close="closeLightbox"
      @toggle-favorite="toggleFavorite(activeRecipeRef)"
      @edit="goEdit(activeRecipeRef)"
      @delete="requestDelete(activeRecipeRef)"
      @print="printRecipe"
    />

    <ConfirmDialog
      :request="uiStore.confirmRequest"
      @confirm="uiStore.resolveConfirm(true)"
      @cancel="uiStore.resolveConfirm(false)"
    />

    <ToastHost
      :toasts="uiStore.toasts"
      @dismiss="(id) => uiStore.dismissToast(id)"
    />
  </div>
</template>
