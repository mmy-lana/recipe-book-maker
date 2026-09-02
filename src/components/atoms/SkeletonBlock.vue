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
    class="w-full animate-pulse bg-stone-200/80 dark:bg-zinc-800"
    role="presentation"
    aria-hidden="true"
  />
</template>
