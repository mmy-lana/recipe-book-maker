<script setup lang="ts">
import { CATEGORIES, CATEGORY_LABELS, type Category } from '@/types/recipe'

export type CategoryFilter = Category | 'all'

defineProps<{
  modelValue: CategoryFilter
}>()

defineEmits<{
  'update:modelValue': [value: CategoryFilter]
}>()

const pills: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] })),
]
</script>

<template>
  <div
    role="group"
    aria-label="Filter by category"
    class="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
  >
    <button
      v-for="pill in pills"
      :key="pill.value"
      type="button"
      :aria-pressed="modelValue === pill.value"
      class="h-11 shrink-0 snap-start rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950"
      :class="
        modelValue === pill.value
          ? 'border-transparent bg-amber-700 text-white shadow-sm dark:bg-amber-500 dark:text-zinc-950 dark:shadow-glow'
          : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'
      "
      @click="$emit('update:modelValue', pill.value)"
    >
      {{ pill.label }}
    </button>
  </div>
</template>
