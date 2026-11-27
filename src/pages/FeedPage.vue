<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onBeforeRouteUpdate, useRoute, useRouter, type LocationQuery } from 'vue-router'
import { BookHeart, RefreshCw } from 'lucide-vue-next'
import type { Recipe } from '@/types/recipe'
import { DEMO_RECIPES } from '@/features/demo/demoRecipes'
import { useRecipeStore } from '@/features/persistence/recipeStore'
import { useFilterStore } from '@/features/persistence/filterStore'
import { useUiStore } from '@/features/persistence/uiStore'
import { useFilterUrlSync } from '@/features/feed/composables/useFilterUrlSync'
import { useRecipeImage, releaseRecipeImage, resolveRecipeImageUrl } from '@/features/persistence/useRecipeImage'
import FilterBar from '@/features/feed/components/FilterBar.vue'
import type { CategoryFilter } from '@/features/feed/components/CategoryPills.vue'
import RecipeGrid from '@/features/feed/components/RecipeGrid.vue'
import RecipeLightbox from '@/features/detail/components/RecipeLightbox.vue'
import SkeletonCard from '@/components/molecules/SkeletonCard.vue'
import EmptyState from '@/components/molecules/EmptyState.vue'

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
    // Only mirror the lightbox into the URL while the feed is the current
    // route. A `replace` issued while another navigation is in flight (e.g.
    // opening the editor) would cancel that navigation.
    if (route.name !== 'feed') return
    const current = typeof route.query.recipe === 'string' ? route.query.recipe : null
    if ((id ?? null) === current) return
    const query = { ...route.query }
    if (id) query.recipe = id
    else delete query.recipe
    void router.replace({ query })
  },
)

function syncFromRouteQuery(query: LocationQuery = route.query): void {
  const id = typeof query.recipe === 'string' ? query.recipe : null
  if (id && recipeStore.byId.get(id)) {
    uiStore.openRecipe(id)
  } else {
    uiStore.closeRecipe()
  }
}

onBeforeRouteUpdate((to) => {
  syncFromRouteQuery(to.query)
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

async function goEdit(recipe: Recipe): Promise<void> {
  // Navigate first and only then drop the lightbox: leaving the feed unmounts
  // it anyway, and closing the sheet up front would fire a competing
  // `replace('/')` that cancels the route change.
  const failure = await router.push({ name: 'edit', params: { id: recipe.id } })
  if (!failure) uiStore.closeRecipe()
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
  document.body.classList.add('print-recipe')
  const after = () => {
    document.body.classList.remove('print-recipe')
    window.removeEventListener('afterprint', after)
  }
  window.addEventListener('afterprint', after)
  window.print()
}

const hasAnyRecipes = computed(() => recipeStore.recipes.length > 0)
</script>

<template>
  <div class="mx-auto max-w-7xl px-3 py-6 sm:px-4 md:px-6">
    <div class="flex flex-col gap-4" data-print="hide">
      <div class="flex items-end justify-between gap-3">
        <div>
          <h1 class="font-display text-2xl text-ink sm:text-3xl dark:text-night-ink">
            Recipe Book
          </h1>
          <h2 class="sr-only">Recipes</h2>
        </div>
      </div>

      <FilterBar
        v-if="hasAnyRecipes"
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
  </div>
</template>
