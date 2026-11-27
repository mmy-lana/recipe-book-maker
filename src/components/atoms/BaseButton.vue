<script setup lang="ts">
import { computed } from 'vue'
import { LoaderCircle } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
    type?: 'button' | 'submit' | 'reset'
    loading?: boolean
    disabled?: boolean
    block?: boolean
  }>(),
  {
    variant: 'primary',
    type: 'button',
    loading: false,
    disabled: false,
    block: false,
  },
)

const variantClasses: Record<NonNullable<typeof props.variant>, string> = {
  primary:
    'border-transparent bg-accent-strong text-white shadow-sm hover:bg-accent active:bg-accent-strong dark:bg-accent-night dark:text-night dark:hover:bg-accent-night dark:active:bg-accent-night-soft',
  secondary:
    'border-line-strong bg-surface text-ink shadow-sm hover:bg-surface-alt active:bg-surface-sunken dark:border-night-line-strong dark:bg-night-card dark:text-night-ink dark:hover:bg-night-card-hover dark:active:bg-night-subtle',
  danger:
    'border-transparent bg-danger-strong text-white shadow-sm hover:bg-danger active:bg-danger-deep dark:bg-danger-night dark:text-night dark:hover:bg-danger-night-strong dark:active:bg-danger-night-soft',
  ghost:
    'border-transparent bg-transparent text-ink-muted hover:bg-surface-sunken/70 active:bg-surface-sunken dark:text-night-muted dark:hover:bg-night-card-hover/60 dark:active:bg-night-card-hover',
}

const buttonClass = computed(() =>
  [
    'relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night',
    'disabled:cursor-not-allowed disabled:opacity-60',
    variantClasses[props.variant],
    props.block ? 'w-full' : '',
  ].join(' '),
)
</script>

<template>
  <button
    :type="props.type"
    :class="buttonClass"
    :disabled="props.disabled || props.loading"
    :aria-busy="props.loading"
  >
    <LoaderCircle v-if="props.loading" class="absolute size-4 animate-spin" aria-hidden="true" />
    <span :class="props.loading ? 'invisible' : 'inline-flex items-center gap-2'">
      <slot />
    </span>
    <span v-if="props.loading" class="sr-only">Loading…</span>
  </button>
</template>
