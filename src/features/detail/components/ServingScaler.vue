<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  servings: number
  multiplier: number
}>()

const emit = defineEmits<{
  'update:multiplier': [value: number]
}>()

const MULTIPLIERS = [1, 2, 3, 4] as const

const scaledServings = computed(() => props.servings * props.multiplier)
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <p class="text-sm font-medium text-stone-700 dark:text-zinc-300">
      Serves
      <span class="tabular-nums text-stone-900 dark:text-zinc-100">
        {{ scaledServings }}
      </span>
    </p>
    <div
      role="group"
      aria-label="Scale recipe servings"
      class="inline-flex items-center gap-1 rounded-full bg-stone-100 p-1 dark:bg-zinc-800"
    >
      <button
        v-for="value in MULTIPLIERS"
        :key="value"
        type="button"
        :aria-pressed="props.multiplier === value"
        :aria-label="`Scale ingredients by ${value}`"
        class="inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950"
        :class="
          props.multiplier === value
            ? 'bg-white text-amber-800 shadow-sm dark:bg-zinc-900 dark:text-amber-200 dark:shadow-glow'
            : 'text-stone-600 hover:bg-stone-200/70 dark:text-zinc-300 dark:hover:bg-zinc-700'
        "
        @click="emit('update:multiplier', value)"
      >
        {{ value }}x
      </button>
    </div>
  </div>
</template>
