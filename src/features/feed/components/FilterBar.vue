<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChevronDown, Heart, ListFilter, X } from 'lucide-vue-next'
import SearchBar from '@/components/molecules/SearchBar.vue'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import CategoryPills, { type CategoryFilter } from './CategoryPills.vue'
import TagFilter, { type TagCount } from './TagFilter.vue'
import ResultsSummary from './ResultsSummary.vue'

const props = defineProps<{
  query: string
  category: CategoryFilter
  selectedTags: string[]
  availableTags: TagCount[]
  favoritesOnly: boolean
  resultCount: number
  hasActiveFilters: boolean
}>()

const emit = defineEmits<{
  'update:query': [value: string]
  'update:category': [value: CategoryFilter]
  'update:favorites': [value: boolean]
  toggleTag: [tag: string]
  clearFilters: []
}>()

const tagsOpen = ref(false)

const queryProxy = computed({
  get: () => props.query,
  set: (value: string) => emit('update:query', value),
})

const activeFilterCount = computed(
  () =>
    (props.category !== 'all' ? 1 : 0) +
    props.selectedTags.length +
    (props.favoritesOnly ? 1 : 0),
)
</script>

<template>
  <div class="w-full min-w-0">
    <!-- Unified filter row: search + category pills + tags disclosure + favorites -->
    <div class="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
      <div class="lg:w-72">
        <SearchBar v-model="queryProxy" />
      </div>

      <div class="min-w-0 lg:flex-1">
        <CategoryPills
          :model-value="props.category"
          @update:model-value="(value) => emit('update:category', value)"
        />
      </div>

      <div class="rounded-2xl bg-white/70 dark:bg-zinc-900/40 lg:bg-transparent lg:dark:bg-transparent">
        <button
          type="button"
          class="flex h-11 items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium text-stone-700 transition-colors duration-150 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:text-zinc-200 dark:hover:bg-zinc-700/70 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950"
          :aria-expanded="tagsOpen"
          aria-controls="tag-filters"
          @click="tagsOpen = !tagsOpen"
        >
          <span class="inline-flex items-center gap-2">
            <ListFilter aria-hidden="true" class="size-4 text-stone-400 dark:text-zinc-500" />
            Tags
            <span
              v-if="activeFilterCount > 0"
              class="rounded-full bg-amber-700 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-white dark:bg-amber-500 dark:text-zinc-950"
              aria-hidden="true"
            >
              {{ activeFilterCount }}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            class="size-4 text-stone-400 transition-transform duration-150 dark:text-zinc-500"
            :class="tagsOpen ? 'rotate-180' : ''"
          />
        </button>
        <div v-if="tagsOpen" id="tag-filters" class="pt-2 lg:absolute lg:z-20 lg:pt-2">
          <div class="rounded-2xl border border-stone-200 bg-white/95 p-3 shadow-card dark:border-zinc-700/70 dark:bg-zinc-800/95">
            <TagFilter
              :tags="props.availableTags"
              :selected="props.selectedTags"
              @toggle="(tag) => emit('toggleTag', tag)"
            />
          </div>
        </div>
      </div>

      <BaseIconButton
        :label="props.favoritesOnly ? 'Show All Recipes' : 'Show Favorites Only'"
        :active="props.favoritesOnly"
        @click="emit('update:favorites', !props.favoritesOnly)"
      >
        <Heart aria-hidden="true" class="size-5" />
      </BaseIconButton>

      <BaseButton v-if="props.hasActiveFilters" variant="ghost" @click="emit('clearFilters')">
        Clear Filters
      </BaseButton>
    </div>

    <!-- Result count + mobile clear -->
    <div class="mt-3 flex items-center justify-between gap-3">
      <ResultsSummary :count="props.resultCount" />
      <BaseButton
        v-if="props.hasActiveFilters"
        variant="ghost"
        class="px-3 lg:hidden"
        @click="emit('clearFilters')"
      >
        <X aria-hidden="true" class="mr-1 size-4" />
        Clear Filters
      </BaseButton>
    </div>
  </div>
</template>
