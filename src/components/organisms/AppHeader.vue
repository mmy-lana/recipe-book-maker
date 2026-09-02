<script setup lang="ts">
import { BookOpen, Plus } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import ThemeToggle from '@/components/molecules/ThemeToggle.vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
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
    class="sticky top-0 z-40 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/85"
  >
    <div
      class="mx-auto flex h-14 max-w-7xl items-center gap-1 px-3 sm:px-4 md:px-6"
    >
      <RouterLink
        to="/"
        class="flex min-h-11 items-center gap-2 rounded-full px-2 font-display text-lg font-semibold text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:text-zinc-100 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950"
        aria-label="Recipe Book home"
      >
        <BookOpen aria-hidden="true" class="size-6 shrink-0 text-amber-700 dark:text-amber-400" />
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
          class="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-amber-700 px-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950 sm:px-4"
        >
          <Plus aria-hidden="true" class="size-5" />
          <span class="hidden md:inline">New Recipe</span>
          <span class="sr-only md:hidden">New Recipe</span>
        </RouterLink>
      </div>
    </div>
  </header>
</template>
