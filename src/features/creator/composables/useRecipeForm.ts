import { computed, onScopeDispose, ref, toValue, type MaybeRefOrGetter } from 'vue'
import { onBeforeRouteLeave, useRouter, type RouteLocationNormalized } from 'vue-router'
import type { Recipe, RecipeDraft } from '@/types/recipe'
import { useRecipeStore } from '@/features/persistence/recipeStore'
import { useUiStore } from '@/features/persistence/uiStore'

/**
 * Page-level form orchestration for create/edit: wiring the save action to the
 * recipe store, tracking dirty state, and installing a leave guard that prompts
 * before discarding unsaved changes (route change + browser unload).
 */
export function useRecipeForm(options: {
  mode: 'create' | 'edit'
  recipeId?: MaybeRefOrGetter<string | undefined>
  onSaved: (id: string) => void
}) {
  const recipeStore = useRecipeStore()
  const uiStore = useUiStore()
  const router = useRouter()

  const dirty = ref(false)
  const saving = ref(false)

  const existingRecipe = computed<Recipe | undefined>(() =>
    options.mode === 'edit'
      ? recipeStore.byId.get(toValue(options.recipeId) ?? '') ?? undefined
      : undefined,
  )

  const submitLabel = computed(() => (options.mode === 'create' ? 'Save Recipe' : 'Save Changes'))

  async function save(draft: RecipeDraft, imageBlob?: Blob | null): Promise<void> {
    saving.value = true
    try {
      let id = toValue(options.recipeId)
      if (options.mode === 'create') {
        const created = await recipeStore.create(draft, imageBlob)
        id = created.id
      } else if (id) {
        await recipeStore.updateFromDraft(id, draft, imageBlob)
      }
      dirty.value = false
      uiStore.pushToast(
        'success',
        options.mode === 'create' ? 'Recipe saved.' : 'Changes saved.',
      )
      options.onSaved(id!)
    } finally {
      saving.value = false
    }
  }

  function markDirty(): void {
    dirty.value = true
  }

  function confirmLeave(): Promise<boolean> {
    return new Promise((resolve) => {
      uiStore.askConfirm({
        title: 'Discard Unsaved Changes?',
        body: 'You have unsaved changes. Leaving this page will discard them.',
        confirmLabel: 'Discard Changes',
        tone: 'danger',
        onConfirm: () => resolve(true),
        onCancel: () => resolve(false),
      })
    })
  }

  onBeforeRouteLeave(async (_to: RouteLocationNormalized, _from: RouteLocationNormalized) => {
    if (!dirty.value) return true
    return confirmLeave()
  })

  if (typeof window !== 'undefined') {
    const beforeUnload = (event: BeforeUnloadEvent): void => {
      if (dirty.value) {
        event.preventDefault()
        event.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', beforeUnload)
    // Cleanup listener on scope teardown.
    onScopeDispose(() => window.removeEventListener('beforeunload', beforeUnload))
  }

  return {
    existingRecipe,
    submitLabel,
    dirty,
    saving,
    save,
    markDirty,
  }
}
