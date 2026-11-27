<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  icon: Component
  label: string
}>()
</script>

<template>
  <span
    class="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-surface-alt px-2.5 py-1 text-xs font-medium text-ink-muted dark:bg-night-card dark:text-night-muted"
  >
    <component :is="icon" aria-hidden="true" class="size-3.5 shrink-0" />
    <span class="min-w-0 truncate">{{ label }}</span>
  </span>
</template>
