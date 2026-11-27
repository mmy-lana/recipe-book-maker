<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    tone?: 'neutral' | 'amber' | 'emerald' | 'rose' | 'glass'
    dot?: boolean
  }>(),
  {
    tone: 'neutral',
    dot: false,
  },
)

const dotClasses: Record<NonNullable<typeof props.tone>, string> = {
  neutral: 'bg-ink-subtle dark:bg-night-subtle',
  amber: 'bg-accent dark:bg-accent-night',
  emerald: 'bg-herb dark:bg-herb-night',
  rose: 'bg-danger dark:bg-danger-night',
  glass: 'bg-surface-alt',
}

const chipClasses: Record<NonNullable<typeof props.tone>, string> = {
  neutral:
    'bg-surface-alt text-ink-muted dark:bg-night-card-hover/80 dark:text-night-ink',
  amber:
    'bg-accent-soft text-accent-deep dark:bg-accent-night/20 dark:text-accent-night-soft-ink',
  emerald:
    'bg-herb-soft text-herb-deep dark:bg-herb-night/20 dark:text-herb-night-soft-ink',
  rose:
    'bg-danger-soft text-danger-deep dark:bg-danger-night/20 dark:text-danger-night-soft-ink',
  glass:
    'border border-white/15 bg-ink/55 text-surface backdrop-blur-md',
}

const chipClass = computed(() =>
  [
    'inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium leading-4',
    'whitespace-nowrap',
    chipClasses[props.tone],
  ].join(' '),
)
</script>

<template>
  <span :class="chipClass">
    <span
      v-if="props.dot"
      :class="['size-1.5 shrink-0 rounded-full', dotClasses[props.tone]]"
      aria-hidden="true"
    />
    <slot />
  </span>
</template>
