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
  neutral: 'bg-stone-400 dark:bg-zinc-500',
  amber: 'bg-amber-600 dark:bg-amber-400',
  emerald: 'bg-emerald-600 dark:bg-emerald-400',
  rose: 'bg-rose-600 dark:bg-rose-400',
  glass: 'bg-stone-100',
}

const chipClasses: Record<NonNullable<typeof props.tone>, string> = {
  neutral:
    'bg-stone-100 text-stone-700 dark:bg-zinc-700/80 dark:text-zinc-200',
  amber:
    'bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-100',
  emerald:
    'bg-emerald-100 text-emerald-900 dark:bg-emerald-400/20 dark:text-emerald-100',
  rose:
    'bg-rose-100 text-rose-900 dark:bg-rose-400/20 dark:text-rose-100',
  glass:
    'border border-white/15 bg-stone-950/55 text-stone-100 backdrop-blur-md',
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
