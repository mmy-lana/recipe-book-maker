<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { BookDown, BookUp, MoreHorizontal, Printer } from 'lucide-vue-next'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import { useFocusTrap } from '@/composables/useFocusTrap'

const props = defineProps<{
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
  if (!menuRoot.value?.contains(event.target as Node)) close()
}

document.addEventListener('pointerdown', onDocumentPointerDown, true)
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown, true)
})

const { container } = useFocusTrap(panel, { onEscape: close })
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
      class="absolute right-0 top-12 z-40 w-72 origin-top-right rounded-2xl border border-stone-200 bg-white p-1.5 shadow-card motion-safe:animate-scale-in md:top-14 dark:border-zinc-700 dark:bg-zinc-800 dark:shadow-card-dark"
    >
      <p class="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-stone-400 dark:text-zinc-500">
        Recipe book
      </p>
      <div class="flex flex-col items-stretch gap-0.5">
        <button
          type="button"
          class="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-stone-700 transition-colors duration-150 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:text-zinc-200 dark:hover:bg-zinc-700/70 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950"
          @click="onExport"
        >
          <BookDown aria-hidden="true" class="size-4 shrink-0 text-stone-400 dark:text-zinc-500" />
          <span class="min-w-0 flex-1">Export Recipes As JSON</span>
        </button>
        <button
          type="button"
          class="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-stone-700 transition-colors duration-150 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:text-zinc-200 dark:hover:bg-zinc-700/70 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950"
          @click="onImportClick"
        >
          <BookUp aria-hidden="true" class="size-4 shrink-0 text-stone-400 dark:text-zinc-500" />
          <span class="min-w-0 flex-1">Import Recipes From JSON</span>
        </button>
        <button
          type="button"
          class="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-stone-700 transition-colors duration-150 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:text-zinc-200 dark:hover:bg-zinc-700/70 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-zinc-950"
          @click="onPrintBook"
        >
          <Printer aria-hidden="true" class="size-4 shrink-0 text-stone-400 dark:text-zinc-500" />
          <span class="min-w-0 flex-1">Print Book (PDF)</span>
          <span
            class="text-xs font-normal tabular-nums text-stone-400 dark:text-zinc-500"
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
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      @change="onFileChange"
    />
  </div>
</template>
