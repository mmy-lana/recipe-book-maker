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
    <legend class="mb-2 text-sm font-medium text-stone-700 dark:text-zinc-300">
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
          class="flex h-11 w-full items-center justify-center rounded-lg border px-2 text-center text-xs font-medium transition-colors duration-150 sm:text-sm peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-amber-600 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-stone-50 dark:peer-focus-visible:ring-amber-400 dark:peer-focus-visible:ring-offset-zinc-950"
          :class="
            modelValue === category
              ? 'border-transparent bg-amber-700 text-white shadow-sm dark:bg-amber-500 dark:text-zinc-950 dark:shadow-glow'
              : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'
          "
        >
          {{ CATEGORY_LABELS[category] }}
        </span>
      </label>
    </div>
  </fieldset>
</template>
