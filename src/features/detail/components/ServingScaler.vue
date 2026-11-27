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
    <p class="text-sm font-medium text-ink-muted dark:text-night-muted">
      Serves
      <span class="tabular-nums text-ink dark:text-night-ink">
        {{ scaledServings }}
      </span>
    </p>
    <div
      role="group"
      aria-label="Scale recipe servings"
      class="inline-flex items-center gap-1 rounded-full bg-surface-alt p-1 dark:bg-night-card"
    >
      <button
        v-for="value in MULTIPLIERS"
        :key="value"
        type="button"
        :aria-pressed="props.multiplier === value"
        :aria-label="`Scale servings to ${value}x`"
        class="inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night"
        :class="
          props.multiplier === value
            ? 'bg-surface text-accent-strong shadow-sm dark:bg-night-alt dark:text-accent-night-soft-ink dark:shadow-glow'
            : 'text-ink-muted hover:bg-surface-sunken/70 dark:text-night-muted dark:hover:bg-night-card-hover'
        "
        @click="emit('update:multiplier', value)"
      >
        {{ value }}x
      </button>
    </div>
  </div>
</template>
