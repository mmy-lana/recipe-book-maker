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
    'border-transparent bg-amber-700 text-white shadow-sm hover:bg-amber-600 active:bg-amber-800 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400 dark:active:bg-amber-300',
  secondary:
    'border-stone-300 bg-white text-stone-900 shadow-sm hover:bg-stone-100 active:bg-stone-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 dark:active:bg-zinc-600',
  danger:
    'border-transparent bg-rose-700 text-white shadow-sm hover:bg-rose-600 active:bg-rose-800 dark:bg-rose-400 dark:text-zinc-950 dark:hover:bg-rose-300 dark:active:bg-rose-200',
  ghost:
    'border-transparent bg-transparent text-stone-700 hover:bg-stone-200/70 active:bg-stone-200 dark:text-zinc-300 dark:hover:bg-zinc-700/60 dark:active:bg-zinc-700',
}

const buttonClass = computed(() =>
  [
    'relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950',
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
