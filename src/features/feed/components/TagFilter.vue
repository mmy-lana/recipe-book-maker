<script setup lang="ts">
import { Check } from 'lucide-vue-next'

export interface TagCount {
  tag: string
  count: number
}

defineProps<{
  tags: TagCount[]
  selected: string[]
}>()

defineEmits<{
  toggle: [tag: string]
}>()
</script>

<template>
  <div
    role="group"
    aria-label="Filter by tags"
    class="flex flex-wrap items-center gap-2"
  >
    <button
      v-for="entry in tags"
      :key="entry.tag"
      type="button"
      :aria-pressed="selected.includes(entry.tag)"
      class="inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night"
      :class="
        selected.includes(entry.tag)
          ? 'border-accent-strong bg-accent-strong text-white dark:border-accent-night dark:bg-accent-night dark:text-night dark:shadow-glow'
          : 'border-line-strong bg-surface text-ink-muted hover:bg-surface-alt dark:border-night-line-strong dark:bg-night-card dark:text-night-ink dark:hover:bg-night-card-hover'
      "
      @click="$emit('toggle', entry.tag)"
    >
      <Check
        v-if="selected.includes(entry.tag)"
        aria-hidden="true"
        class="size-3.5"
      />
      <span>{{ entry.tag }}</span>
      <span v-if="entry.count > 1" class="text-xs font-normal opacity-70" aria-hidden="true">
        {{ entry.count }}
      </span>
    </button>
  </div>
</template>
