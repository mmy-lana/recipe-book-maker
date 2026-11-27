<script setup lang="ts">
withDefaults(
  defineProps<{
    aspect?: string
    rounded?: string
  }>(),
  {
    aspect: 'aspect-[4/5]',
    rounded: 'rounded-card',
  },
)
</script>

<template>
  <div
    :class="[aspect, rounded]"
    class="w-full animate-pulse bg-surface-sunken/80 dark:bg-night-card"
    role="presentation"
    aria-hidden="true"
  />
</template>
