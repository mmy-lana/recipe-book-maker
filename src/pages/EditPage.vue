<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RecipeForm from '@/features/creator/components/RecipeForm.vue'
import { useRecipeStore } from '@/features/persistence/recipeStore'
import { useUiStore } from '@/features/persistence/uiStore'
import { useRecipeForm } from '@/features/creator/composables/useRecipeForm'
import type { RecipeDraft } from '@/types/recipe'

const recipeStore = useRecipeStore()
const uiStore = useUiStore()
const route = useRoute()
const router = useRouter()

const recipeId = computed(() => String(route.params.id ?? ''))

const { existingRecipe, submitLabel, save, markDirty } = useRecipeForm({
  mode: 'edit',
  recipeId,
  onSaved: () => {
    void router.push({ name: 'feed' })
  },
})

// The store hydrates asynchronously from IndexedDB, so a direct load or reload
// of /edit/:id would see an empty store before the recipes arrive. Redirect
// only once hydration has finished, otherwise a deep link bounces home.
const hydrated = computed(() => recipeStore.hydrated)
const notFound = computed(() => hydrated.value && !existingRecipe.value)

watch(
  notFound,
  (missing) => {
    if (!missing) return
    uiStore.pushToast('error', 'That recipe could not be found.')
    void router.replace({ name: 'feed' })
  },
  { immediate: true },
)

async function handleSave(payload: { draft: RecipeDraft; imageBlob: Blob | null }): Promise<void> {
  await save(payload.draft, payload.imageBlob)
}
</script>

<template>
  <div class="mx-auto max-w-5xl px-3 py-8 sm:px-4 md:px-6">
    <template v-if="existingRecipe">
      <h1 class="mb-6 font-display text-2xl text-ink sm:text-3xl dark:text-night-ink">
        Edit Recipe
      </h1>
      <RecipeForm
        :initial="existingRecipe"
        :submit-label="submitLabel"
        :tag-suggestions="recipeStore.allTags.map((entry) => entry.tag)"
        @save="handleSave"
        @dirty-change="(isDirty) => markDirty()"
        @cancel="router.push({ name: 'feed' })"
      />
    </template>
    <p
      v-else-if="!hydrated"
      class="text-sm text-ink-muted dark:text-night-muted"
      role="status"
    >
      Loading recipe…
    </p>
  </div>
</template>
