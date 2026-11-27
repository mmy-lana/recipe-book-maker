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
    class="no-scrollbar flex items-center gap-2 overflow-x-auto scroll-smooth snap-x"
  >
    <button
      v-for="pill in pills"
      :key="pill.value"
      type="button"
      :aria-pressed="modelValue === pill.value"
      class="h-11 shrink-0 snap-start rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night"
      :class="
        modelValue === pill.value
          ? 'border-transparent bg-accent-strong text-white shadow-sm dark:bg-accent-night dark:text-night dark:shadow-glow'
          : 'border-line-strong bg-surface text-ink-muted hover:bg-surface-alt dark:border-night-line-strong dark:bg-night-card dark:text-night-ink dark:hover:bg-night-card-hover'
      "
      @click="$emit('update:modelValue', pill.value)"
    >
      {{ pill.label }}
    </button>
  </div>
</template>
