<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { Ingredient, Recipe, RecipeDraft, RecipeImage, RecipeStep } from '@/types/recipe'
import { createId } from '@/lib/ids'
import BaseInput from '@/components/atoms/BaseInput.vue'
import BaseTextarea from '@/components/atoms/BaseTextarea.vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import ImageDropzone from './ImageDropzone.vue'
import IngredientRows from './IngredientRows.vue'
import StepList from './StepList.vue'
import TagEditor from './TagEditor.vue'
import CategoryPicker from './CategoryPicker.vue'
import DifficultyPicker from './DifficultyPicker.vue'

const props = defineProps<{
  initial?: Recipe
  submitLabel: string
  tagSuggestions: string[]
}>()

const emit = defineEmits<{
  save: [{ draft: RecipeDraft; imageBlob: Blob | null }]
  cancel: []
  dirtyChange: [isDirty: boolean]
}>()

let touched = false

function touch(): void {
  if (!touched) {
    touched = true
    emit('dirtyChange', true)
  }
}

function newIngredient(): Ingredient {
  return { id: createId(), amount: null, unit: '', name: '' }
}

function newStep(): RecipeStep {
  return { id: createId(), text: '' }
}

function recipeToDraft(recipe: Recipe): RecipeDraft {
  return {
    title: recipe.title,
    description: recipe.description,
    category: recipe.category,
    tags: [...recipe.tags],
    cookTimeMinutes: String(recipe.cookTimeMinutes),
    difficulty: recipe.difficulty,
    servings: String(recipe.servings),
    image: recipe.image,
    ingredients: recipe.ingredients.map((ingredient) => ({ ...ingredient })),
    steps: recipe.steps.map((step) => ({ ...step })),
  }
}

const draft = ref<RecipeDraft>(
  props.initial
    ? recipeToDraft(props.initial)
    : {
        title: '',
        description: '',
        category: 'breakfast',
        tags: [],
        cookTimeMinutes: '20',
        difficulty: 'easy',
        servings: '4',
        image: undefined,
        ingredients: [newIngredient()],
        steps: [newStep()],
      },
)

const errors = ref<Record<string, string>>({})

// --- Image preview lifecycle -----------------------------------------------
// The form owns a temporary object URL for the currently selected upload so the
// dropzone can preview it. Demo/initial inline data URLs render directly.
const previewUrl = ref<string | null>(null)
const activeImageBlob = ref<Blob | null>(null)
let activeObjectUrl: string | null = null

function revokeActiveUrl(): void {
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl)
    activeObjectUrl = null
  }
}

function onImageFile(file: File): void {
  touch()
  revokeActiveUrl()
  activeObjectUrl = URL.createObjectURL(file)
  previewUrl.value = activeObjectUrl
  activeImageBlob.value = file
  const image = new Image()
  image.onload = () => {
    draft.value.image = {
      kind: 'stored',
      idbKey: '',
      width: image.naturalWidth,
      height: image.naturalHeight,
    }
  }
  image.src = activeObjectUrl
}

function removeImage(): void {
  touch()
  revokeActiveUrl()
  previewUrl.value = null
  activeImageBlob.value = null
  draft.value.image = undefined
}

onBeforeUnmount(revokeActiveUrl)

const displayPreview = computed(() => {
  if (previewUrl.value) return previewUrl.value
  if (draft.value.image?.kind === 'inline') return draft.value.image.dataUrl
  return null
})

const isImageLoading = computed(() => Boolean(previewUrl.value && !draft.value.image))

// --- Validation -------------------------------------------------------------

const titleInput = ref<{ focus: () => void } | null>(null)
const cookTimeInput = ref<{ focus: () => void } | null>(null)
const servingsInput = ref<{ focus: () => void } | null>(null)
const ingredientHeading = ref<HTMLElement | null>(null)
const stepHeading = ref<HTMLElement | null>(null)

function validate(): boolean {
  const nextErrors: Record<string, string> = {}
  if (!draft.value.title.trim()) nextErrors.title = 'Title is required.'
  else if (draft.value.title.trim().length > 80) nextErrors.title = 'Title must be 80 characters or fewer.'
  if (!draft.value.ingredients.some((ingredient) => ingredient.name.trim())) {
    nextErrors.ingredients = 'Add at least one ingredient with a name.'
  }
  if (!draft.value.steps.some((step) => step.text.trim())) {
    nextErrors.steps = 'Add at least one direction step.'
  }
  const cookTime = Number(draft.value.cookTimeMinutes)
  if (!Number.isInteger(cookTime) || cookTime < 1 || cookTime > 600) {
    nextErrors.cookTimeMinutes = 'Cook time must be a whole number from 1 to 600 minutes.'
  }
  const servings = Number(draft.value.servings)
  if (!Number.isInteger(servings) || servings < 1 || servings > 50) {
    nextErrors.servings = 'Servings must be a whole number from 1 to 50.'
  }
  errors.value = nextErrors
  if (Object.keys(nextErrors).length > 0) {
    focusFirstError()
    return false
  }
  return true
}

function focusFirstError(): void {
  const first = ['title', 'cookTimeMinutes', 'servings', 'ingredients', 'steps'].find(
    (key) => errors.value[key],
  )
  if (first === 'title') titleInput.value?.focus()
  else if (first === 'cookTimeMinutes') cookTimeInput.value?.focus()
  else if (first === 'servings') servingsInput.value?.focus()
  else if (first === 'ingredients') ingredientHeading.value?.scrollIntoView({ block: 'center' })
  else if (first === 'steps') stepHeading.value?.scrollIntoView({ block: 'center' })
}

function handleSubmit(): void {
  if (!validate()) return
  const cleanDraft: RecipeDraft = {
    ...draft.value,
    ingredients: draft.value.ingredients.filter((i) => i.name.trim() !== ''),
    steps: draft.value.steps.filter((s) => s.text.trim() !== ''),
  }
  emit('save', { draft: cleanDraft, imageBlob: activeImageBlob.value })
}

// --- Ingredients & steps ----------------------------------------------------

function addIngredient(): void {
  touch()
  draft.value.ingredients.push(newIngredient())
}

function removeIngredient(index: number): void {
  touch()
  draft.value.ingredients.splice(index, 1)
}

function moveIngredient(index: number, direction: -1 | 1): void {
  const target = index + direction
  if (target < 0 || target >= draft.value.ingredients.length) return
  touch()
  const next = [...draft.value.ingredients]
  ;[next[index], next[target]] = [next[target], next[index]]
  draft.value.ingredients = next
}

function addStep(): void {
  touch()
  draft.value.steps.push(newStep())
}

function removeStep(index: number): void {
  touch()
  draft.value.steps.splice(index, 1)
}

function moveStep(index: number, direction: -1 | 1): void {
  const target = index + direction
  if (target < 0 || target >= draft.value.steps.length) return
  touch()
  const next = [...draft.value.steps]
  ;[next[index], next[target]] = [next[target], next[index]]
  draft.value.steps = next
}

function setBasicField(key: 'cookTimeMinutes' | 'servings', value: string): void {
  touch()
  draft.value[key] = value
}

function onTitleChange(value: string): void {
  touch()
  draft.value.title = value
}

function onDescriptionChange(value: string): void {
  touch()
  draft.value.description = value
}

function onCategoryChange(value: RecipeDraft['category']): void {
  touch()
  draft.value.category = value
}

function onDifficultyChange(value: RecipeDraft['difficulty']): void {
  touch()
  draft.value.difficulty = value
}

function onTagsChange(value: string[]): void {
  touch()
  draft.value.tags = value
}

function onIngredientsChange(value: Ingredient[]): void {
  touch()
  draft.value.ingredients = value
}

function onStepsChange(value: RecipeStep[]): void {
  touch()
  draft.value.steps = value
}
</script>

<template>
  <form class="w-full min-w-0" novalidate @submit.prevent="handleSubmit">
    <div class="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
      <!-- Left column: image + basics -->
      <div class="flex flex-col gap-8 lg:sticky lg:top-24">
        <ImageDropzone
          :model-value="draft.image"
          :preview-url="displayPreview"
          :loading="isImageLoading"
          @change="onImageFile"
          @update:model-value="
            (value) => {
              if (!value) removeImage()
            }
          "
        />
        <div class="flex flex-col gap-5">
          <BaseInput
            ref="titleInput"
            id="recipe-title"
            label="Title"
            :model-value="draft.title"
            :error="errors.title ?? null"
            placeholder="e.g. Golden Morning Pancakes"
            maxlength="80"
            autocomplete="off"
            @update:model-value="onTitleChange"
          />
          <BaseTextarea
            id="recipe-description"
            label="Description"
            :model-value="draft.description"
            placeholder="A short, mouth-watering summary…"
            :rows="3"
            autocomplete="off"
            @update:model-value="onDescriptionChange"
          />
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <BaseInput
              ref="cookTimeInput"
              id="recipe-cook-time"
              label="Cook Time (min)"
              type="number"
              inputmode="numeric"
              min="1"
              max="600"
              step="1"
              :model-value="draft.cookTimeMinutes"
              :error="errors.cookTimeMinutes ?? null"
              placeholder="e.g. 25"
              autocomplete="off"
              class="appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              @update:model-value="setBasicField('cookTimeMinutes', $event)"
            />
            <BaseInput
              ref="servingsInput"
              id="recipe-servings"
              label="Servings"
              type="number"
              inputmode="numeric"
              min="1"
              max="50"
              step="1"
              :model-value="draft.servings"
              :error="errors.servings ?? null"
              placeholder="e.g. 4"
              autocomplete="off"
              class="appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              @update:model-value="setBasicField('servings', $event)"
            />
            <CategoryPicker
              :model-value="draft.category"
              @update:model-value="onCategoryChange"
            />
            <DifficultyPicker
              :model-value="draft.difficulty"
              @update:model-value="onDifficultyChange"
            />
          </div>
          <TagEditor
            :model-value="draft.tags"
            :suggestions="props.tagSuggestions"
            @update:model-value="onTagsChange"
          />
        </div>
      </div>

      <!-- Right column: ingredients + steps -->
      <div class="flex flex-col gap-8">
        <div ref="ingredientHeading">
          <p
            v-if="errors.ingredients"
            class="mb-2 text-sm text-rose-600 dark:text-rose-400"
            role="alert"
          >
            {{ errors.ingredients }}
          </p>
          <IngredientRows
            :ingredients="draft.ingredients"
            @update:ingredients="onIngredientsChange"
            @add="addIngredient"
            @remove="removeIngredient"
            @move="moveIngredient"
          />
        </div>
        <div ref="stepHeading">
          <p
            v-if="errors.steps"
            class="mb-2 text-sm text-rose-600 dark:text-rose-400"
            role="alert"
          >
            {{ errors.steps }}
          </p>
          <StepList
            :steps="draft.steps"
            @update:steps="onStepsChange"
            @add="addStep"
            @remove="removeStep"
            @move="moveStep"
          />
        </div>
      </div>
    </div>

    <!-- Sticky save bar -->
    <div
      class="sticky bottom-0 z-30 mt-8 -mx-4 border-t border-stone-200 bg-stone-50/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-t-2xl lg:px-0"
    >
      <div class="flex items-center justify-between gap-3">
        <BaseButton variant="secondary" @click="emit('cancel')">Cancel</BaseButton>
        <BaseButton type="submit" class="min-w-32">
          {{ props.submitLabel }}
        </BaseButton>
      </div>
    </div>
  </form>
</template>
