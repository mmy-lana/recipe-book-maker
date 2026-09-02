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
      class="inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950"
      :class="
        selected.includes(entry.tag)
          ? 'border-amber-700 bg-amber-700 text-white dark:border-amber-500 dark:bg-amber-500 dark:text-zinc-950 dark:shadow-glow'
          : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'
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
