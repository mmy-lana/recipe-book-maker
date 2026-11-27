<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { BookDown, BookUp, MoreHorizontal, Printer } from 'lucide-vue-next'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import { useFocusTrap } from '@/composables/useFocusTrap'

defineProps<{
  /** Number of recipes that would be exported — used in the menu item hint. */
  recipeCount: number
}>()

const emit = defineEmits<{
  export: []
  importFile: [file: File]
  printBook: []
}>()

const menuRoot = ref<HTMLElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const open = ref(false)

function close(): void {
  open.value = false
  trigger.value?.focus()
}

function onExport(): void {
  emit('export')
  close()
}

function onImportClick(): void {
  fileInput.value?.click()
}

function onFileChange(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) emit('importFile', file)
  input.value = ''
  close()
}

function onPrintBook(): void {
  emit('printBook')
  close()
}

function onDocumentPointerDown(event: PointerEvent): void {
  // Only react while the menu is open; close() restores focus and must never
  // steal it (and scroll the page) on unrelated clicks.
  if (open.value && !menuRoot.value?.contains(event.target as Node)) close()
}

document.addEventListener('pointerdown', onDocumentPointerDown, true)
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown, true)
})

useFocusTrap(panel, { onEscape: close })
</script>

<template>
  <div ref="menuRoot" class="relative">
    <BaseIconButton
      ref="trigger"
      label="Export, import, and print menu"
      :active="open"
      @click="open = !open"
    >
      <MoreHorizontal aria-hidden="true" class="size-5" />
    </BaseIconButton>

    <div
      v-if="open"
      ref="panel"
      class="absolute right-0 top-12 z-40 w-72 origin-top-right rounded-2xl border border-line bg-surface p-1.5 shadow-card motion-safe:animate-scale-in md:top-14 dark:border-night-line-strong dark:bg-night-card dark:shadow-card-dark"
    >
      <p class="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle dark:text-night-subtle">
        Recipe book
      </p>
      <div class="flex flex-col items-stretch gap-0.5">
        <button
          type="button"
          class="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:text-night-ink dark:hover:bg-night-card-hover/70 dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night"
          @click="onExport"
        >
          <BookDown aria-hidden="true" class="size-4 shrink-0 text-ink-subtle dark:text-night-subtle" />
          <span class="min-w-0 flex-1">Export Recipes As JSON</span>
        </button>
        <button
          type="button"
          class="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:text-night-ink dark:hover:bg-night-card-hover/70 dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night"
          @click="onImportClick"
        >
          <BookUp aria-hidden="true" class="size-4 shrink-0 text-ink-subtle dark:text-night-subtle" />
          <span class="min-w-0 flex-1">Import Recipes From JSON</span>
        </button>
        <button
          type="button"
          class="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:text-night-ink dark:hover:bg-night-card-hover/70 dark:focus-visible:ring-accent-night dark:focus-visible:ring-offset-night"
          @click="onPrintBook"
        >
          <Printer aria-hidden="true" class="size-4 shrink-0 text-ink-subtle dark:text-night-subtle" />
          <span class="min-w-0 flex-1">Print Book (PDF)</span>
          <span
            class="text-xs font-normal tabular-nums text-ink-subtle dark:text-night-subtle"
            aria-hidden="true"
          >
            {{ recipeCount }}
          </span>
        </button>
      </div>
    </div>

    <input
      ref="fileInput"
      type="file"
      accept="application/json,.json"
      class="sr-only min-h-6 min-w-6"
      tabindex="-1"
      aria-hidden="true"
      aria-label="Recipe file to import"
      @change="onFileChange"
    />
  </div>
</template>
