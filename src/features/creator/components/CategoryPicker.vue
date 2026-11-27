<script setup lang="ts">
import { CATEGORIES, CATEGORY_LABELS, type Category } from '@/types/recipe'

defineProps<{
  modelValue: Category
}>()

defineEmits<{
  'update:modelValue': [value: Category]
}>()
</script>

<template>
  <fieldset>
    <legend class="mb-2 text-sm font-medium text-ink-muted dark:text-night-muted">
      Category
    </legend>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <label
        v-for="category in CATEGORIES"
        :key="category"
        class="relative cursor-pointer"
      >
        <input
          type="radio"
          name="recipe-category"
          :value="category"
          :checked="modelValue === category"
          class="peer sr-only"
          @change="$emit('update:modelValue', category)"
        />
        <span
          class="flex h-11 w-full items-center justify-center rounded-lg border px-2 text-center text-xs font-medium transition-colors duration-150 sm:text-sm peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface dark:peer-focus-visible:ring-accent-night dark:peer-focus-visible:ring-offset-night"
          :class="
            modelValue === category
              ? 'border-transparent bg-accent-strong text-white shadow-sm dark:bg-accent-night dark:text-night dark:shadow-glow'
              : 'border-line-strong bg-surface text-ink-muted hover:bg-surface-alt dark:border-night-line-strong dark:bg-night-card dark:text-night-ink dark:hover:bg-night-card-hover'
          "
        >
          {{ CATEGORY_LABELS[category] }}
        </span>
      </label>
    </div>
  </fieldset>
</template>
