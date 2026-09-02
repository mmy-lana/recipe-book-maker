import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface FilterState {
  query: string
  category: string
  tags: string[]
  favoritesOnly: boolean
}

export const useFilterStore = defineStore('filter', () => {
  const query = ref('')
  const category = ref('all')
  const tags = ref<string[]>([])
  const favoritesOnly = ref(false)

  function setQuery(value: string): void {
    query.value = value
  }

  function setCategory(value: string): void {
    category.value = value
  }

  function toggleTag(tag: string): void {
    if (tags.value.includes(tag)) {
      tags.value = tags.value.filter((existing) => existing !== tag)
    } else {
      tags.value = [...tags.value, tag]
    }
  }

  function setFavoritesOnly(value: boolean): void {
    favoritesOnly.value = value
  }

  function clearFilters(): void {
    query.value = ''
    category.value = 'all'
    tags.value = []
    favoritesOnly.value = false
  }

  const hasActiveFilters = computed(
    () => query.value.trim() !== '' || category.value !== 'all' || tags.value.length > 0 || favoritesOnly.value,
  )

  return {
    query,
    category,
    tags,
    favoritesOnly,
    hasActiveFilters,
    setQuery,
    setCategory,
    toggleTag,
    setFavoritesOnly,
    clearFilters,
  }
})
