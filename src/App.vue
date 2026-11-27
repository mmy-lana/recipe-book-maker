<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from '@/components/organisms/AppHeader.vue'
import { useRecipeStore } from '@/features/persistence/recipeStore'
import { useUiStore } from '@/features/persistence/uiStore'
import ConfirmDialog from '@/components/molecules/ConfirmDialog.vue'
import ToastHost from '@/components/molecules/ToastHost.vue'
import { downloadPayload, parseImportPayload, describeImport } from '@/features/persistence/exportImport'
import { usePrintMode } from '@/composables/usePrintMode'

const recipeStore = useRecipeStore()
const uiStore = useUiStore()

const recipeCount = computed(() => recipeStore.recipes.length)

onMounted(() => {
  void recipeStore.hydrate()
})

usePrintMode()

async function handleExport(): Promise<void> {
  const payload = await recipeStore.exportPayload()
  downloadPayload(payload)
  uiStore.pushToast(
    'success',
    `Exported ${payload.recipes.length} recipe${payload.recipes.length === 1 ? '' : 's'}.`,
  )
}

function handleImportFile(file: File): void {
  const reader = new FileReader()
  reader.onload = () => {
    const text = String(reader.result ?? '')
    const { payload, skipped, error } = parseImportPayload(text)
    if (error || !payload) {
      uiStore.pushToast('error', error ?? 'Could not read that file.')
      return
    }
    const existingIds = new Set(recipeStore.recipes.map((recipe) => recipe.id))
    const summary = describeImport(payload, existingIds)
    uiStore.askConfirm({
      title: 'Import Recipes?',
      body: `${summary}${skipped > 0 ? ` ${skipped} invalid entr${skipped === 1 ? 'y' : 'ies'} skipped.` : ''}`,
      confirmLabel: 'Import',
      tone: 'default',
      onConfirm: async () => {
        const { imported, updated } = await recipeStore.importFromPayload(payload)
        const summaryParts: string[] = []
        if (imported > 0) summaryParts.push(`${imported} new recipe${imported === 1 ? '' : 's'} added`)
        if (updated > 0) summaryParts.push(`${updated} recipe${updated === 1 ? '' : 's'} updated`)
        if (skipped > 0) summaryParts.push(`${skipped} invalid entr${skipped === 1 ? 'y' : 'ies'} skipped`)
        uiStore.pushToast('success', `Import complete: ${summaryParts.join(', ')}.`)
      },
    })
  }
  reader.readAsText(file)
}

function handlePrintBook(): void {
  document.body.classList.add('print-book')
  const after = () => {
    document.body.classList.remove('print-book')
    window.removeEventListener('afterprint', after)
  }
  window.addEventListener('afterprint', after)
  window.print()
}
</script>

<template>
  <div class="min-h-svh overflow-x-hidden">
    <a
      href="#main"
      class="sr-only min-h-6 min-w-6 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent-strong focus:px-4 focus:py-2 focus:text-white focus:shadow-card"
    >
      Skip to recipes
    </a>

    <AppHeader
      :recipe-count="recipeCount"
      data-print="hide"
      @export="handleExport"
      @import-file="handleImportFile"
      @print-book="handlePrintBook"
    />

    <main id="main">
      <RouterView />
    </main>

    <ConfirmDialog
      :request="uiStore.confirmRequest"
      @confirm="uiStore.resolveConfirm(true)"
      @cancel="uiStore.resolveConfirm(false)"
    />

    <ToastHost
      :toasts="uiStore.toasts"
      @dismiss="(id) => uiStore.dismissToast(id)"
    />
  </div>
</template>
