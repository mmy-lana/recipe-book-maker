<script setup lang="ts">
import SkeletonBlock from '@/components/atoms/SkeletonBlock.vue'

withDefaults(
  defineProps<{
    aspect?: string
  }>(),
  {
    aspect: 'aspect-[4/5]',
  },
)
</script>

<template>
  <div class="mb-4 break-inside-avoid md:mb-6" aria-hidden="true">
    <SkeletonBlock :aspect="aspect" />
    <div class="space-y-2.5 pt-4">
      <div class="h-4 w-3/4 animate-pulse rounded-full bg-surface-sunken/80 dark:bg-night-card" />
      <div class="h-3 w-1/2 animate-pulse rounded-full bg-surface-sunken/60 dark:bg-night-card/70" />
      <div class="h-3 w-2/3 animate-pulse rounded-full bg-surface-sunken/60 dark:bg-night-card/70" />
    </div>
  </div>
</template>
