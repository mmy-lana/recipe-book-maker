import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFilterStore } from '@/features/persistence/filterStore'

/**
 * Keeps the filter store in sync with URL query params (q, cat, tags, fav, recipe).
 * Hydrates the store from the route on mount and writes debounced updates back
 * to the URL when the store changes.
 */
export function useFilterUrlSync(): void {
  const filterStore = useFilterStore()
  const route = useRoute()
  const router = useRouter()

  // Hydrate from route on mount.
  const query = route.query.q
  if (typeof query === 'string' && query !== '') filterStore.setQuery(query)

  const cat = route.query.cat
  if (typeof cat === 'string' && cat !== 'all') filterStore.setCategory(cat)

  const tags = route.query.tags
  if (typeof tags === 'string' && tags !== '') {
    filterStore.tags = tags.split(',').filter(Boolean)
  }

  const fav = route.query.fav
  if (fav === '1') filterStore.setFavoritesOnly(true)

  let timer: number | null = null

  watch(
    () => [filterStore.query, filterStore.category, filterStore.tags.join(','), filterStore.favoritesOnly],
    () => {
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        void router.replace({
          query: {
            ...(filterStore.query ? { q: filterStore.query } : {}),
            ...(filterStore.category !== 'all' ? { cat: filterStore.category } : {}),
            ...(filterStore.tags.length > 0 ? { tags: filterStore.tags.join(',') } : {}),
            ...(filterStore.favoritesOnly ? { fav: '1' } : {}),
          },
        })
      }, 300)
    },
  )
}
