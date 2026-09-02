<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Visible to assistive tech as the accessible name; also used for native tooltips. */
    label: string
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    active?: boolean
    variant?: 'ghost' | 'primary' | 'secondary' | 'danger' | 'light'
  }>(),
  {
    type: 'button',
    disabled: false,
    active: false,
    variant: 'ghost',
  },
)

const ACTIVE_CLASSES =
  'bg-amber-700 text-white hover:bg-amber-600 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400 dark:shadow-glow'

const variantClasses: Record<NonNullable<typeof props.variant>, string> = {
  ghost:
    'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900 dark:text-zinc-300 dark:hover:bg-zinc-700/60 dark:hover:text-zinc-100',
  primary:
    'bg-amber-700 text-white hover:bg-amber-600 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400',
  secondary:
    'border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
  danger:
    'text-rose-600 hover:bg-rose-100 hover:text-rose-700 dark:text-rose-300 dark:hover:bg-rose-400/15 dark:hover:text-rose-200',
  light:
    'bg-white/95 text-stone-800 shadow-sm hover:bg-white dark:bg-zinc-800/95 dark:text-zinc-100 dark:hover:bg-zinc-700',
}

const iconClass = computed(() =>
  [
    'inline-flex size-11 shrink-0 items-center justify-center rounded-full',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950',
    'disabled:cursor-not-allowed disabled:opacity-50',
    props.active ? ACTIVE_CLASSES : variantClasses[props.variant],
  ].join(' '),
)
</script>

<template>
  <button
    :type="props.type"
    :class="iconClass"
    :disabled="props.disabled"
    :aria-label="props.label"
    :aria-pressed="props.active"
    :title="props.label"
  >
    <span aria-hidden="true" class="inline-flex items-center justify-center">
      <slot />
    </span>
  </button>
</template>
