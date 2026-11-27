<script setup lang="ts">
import { computed, ref } from 'vue'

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
  'bg-accent-strong text-white hover:bg-accent dark:bg-accent-night dark:text-night dark:hover:bg-accent-night dark:shadow-glow'

const variantClasses: Record<NonNullable<typeof props.variant>, string> = {
  ghost:
    'text-ink-muted hover:bg-surface-sunken/70 hover:text-ink dark:text-night-muted dark:hover:bg-night-card-hover/60 dark:hover:text-night-ink',
  primary:
    'bg-accent-strong text-white hover:bg-accent dark:bg-accent-night dark:text-night dark:hover:bg-accent-night',
  secondary:
    'border border-line-strong bg-surface text-ink-muted hover:bg-surface-alt dark:border-night-line-strong dark:bg-night-card dark:text-night-ink dark:hover:bg-night-card-hover',
  danger:
    'text-danger hover:bg-danger-soft hover:text-danger-strong dark:text-danger-night dark:hover:bg-danger-night/15 dark:hover:text-danger-night-soft-ink',
  light:
    'bg-surface/95 text-ink shadow-sm hover:bg-surface dark:bg-night-card/95 dark:text-night-ink dark:hover:bg-night-card-hover',
}

const buttonEl = ref<HTMLButtonElement | null>(null)

/** Mirrors BaseInput: parent template refs target this component, not the inner button. */
defineExpose({
  focus: () => buttonEl.value?.focus(),
})

const iconClass = computed(() =>
  [
    'inline-flex size-11 shrink-0 items-center justify-center rounded-full',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night',
    'disabled:cursor-not-allowed disabled:opacity-50',
    props.active ? ACTIVE_CLASSES : variantClasses[props.variant],
  ].join(' '),
)
</script>

<template>
  <button
    ref="buttonEl"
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
