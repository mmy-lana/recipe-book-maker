<script setup lang="ts">
import { BookOpen, Plus } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import ThemeToggle from '@/components/molecules/ThemeToggle.vue'
import ExportImportMenu from '@/components/organisms/ExportImportMenu.vue'

defineProps<{
  recipeCount: number
}>()

defineEmits<{
  export: []
  importFile: [file: File]
  printBook: []
}>()
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-line/80 bg-surface/90 backdrop-blur dark:border-night-line-soft dark:bg-night/85"
  >
    <div
      class="mx-auto flex h-14 max-w-7xl items-center gap-1 px-3 sm:px-4 md:px-6"
    >
      <RouterLink
        to="/"
        class="flex min-h-11 items-center gap-2 rounded-full px-2 font-display text-lg font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:text-night-ink dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night"
        aria-label="Recipe Book home"
      >
        <BookOpen aria-hidden="true" class="size-6 shrink-0 text-accent-strong dark:text-accent-night" />
        <span class="hidden sm:inline">Recipe Book</span>
      </RouterLink>

      <div class="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <ExportImportMenu
          :recipe-count="recipeCount"
          @export="$emit('export')"
          @import-file="$emit('importFile', $event)"
          @print-book="$emit('printBook')"
        />
        <RouterLink
          to="/create"
          class="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-accent-strong px-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:bg-accent-night dark:text-night dark:hover:bg-accent-night dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night sm:px-4"
        >
          <Plus aria-hidden="true" class="size-5" />
          <span class="hidden md:inline">New Recipe</span>
          <span class="sr-only md:hidden">New Recipe</span>
        </RouterLink>
      </div>
    </div>
  </header>
</template>
