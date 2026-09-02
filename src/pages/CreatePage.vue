<script setup lang="ts">
import { useRouter } from 'vue-router'
import RecipeForm from '@/features/creator/components/RecipeForm.vue'
import { useRecipeStore } from '@/features/persistence/recipeStore'
import { useRecipeForm } from '@/features/creator/composables/useRecipeForm'
import type { RecipeDraft } from '@/types/recipe'

const recipeStore = useRecipeStore()
const router = useRouter()

const { submitLabel, save, markDirty } = useRecipeForm({
  mode: 'create',
  onSaved: (id) => {
    void router.replace({ name: 'edit', params: { id } })
  },
})

async function handleSave(payload: { draft: RecipeDraft; imageBlob: Blob | null }): Promise<void> {
  await save(payload.draft, payload.imageBlob)
}
</script>

<template>
  <div class="mx-auto max-w-5xl px-3 py-8 sm:px-4 md:px-6">
    <h1 class="mb-6 font-display text-2xl text-stone-900 sm:text-3xl dark:text-zinc-100">
      New Recipe
    </h1>
    <RecipeForm
      :submit-label="submitLabel"
      :tag-suggestions="recipeStore.allTags.map((entry) => entry.tag)"
      @save="handleSave"
      @dirty-change="(isDirty) => markDirty()"
      @cancel="router.push({ name: 'feed' })"
    />
  </div>
</template>
