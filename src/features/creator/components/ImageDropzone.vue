<script setup lang="ts">
import { computed, ref } from 'vue'
import { ImagePlus, Trash2 } from 'lucide-vue-next'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import type { RecipeImage } from '@/types/recipe'

const props = withDefaults(
  defineProps<{
    modelValue: RecipeImage | undefined
    previewUrl?: string | null
    loading?: boolean
  }>(),
  {
    modelValue: undefined,
    previewUrl: null,
    loading: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: RecipeImage | undefined]
  change: [file: File]
}>()

const dragActive = ref(false)
const pickInput = ref<HTMLInputElement | null>(null)
let dragCounter = 0

const hasPreview = computed(() => Boolean(props.previewUrl))
const previewStyle = computed(() => {
  if (!props.modelValue) return { aspectRatio: '16 / 9' }
  return { aspectRatio: `${props.modelValue.width} / ${props.modelValue.height}` }
})

function onDragEnter(event: DragEvent): void {
  event.preventDefault()
  dragCounter += 1
  dragActive.value = true
}

function onDragOver(event: DragEvent): void {
  event.preventDefault()
  event.dataTransfer!.dropEffect = 'copy'
}

function onDragLeave(event: DragEvent): void {
  event.preventDefault()
  dragCounter -= 1
  if (dragCounter <= 0) {
    dragCounter = 0
    dragActive.value = false
  }
}

function onDrop(event: DragEvent): void {
  event.preventDefault()
  dragCounter = 0
  dragActive.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file && file.type.startsWith('image/')) {
    emit('change', file)
  }
}

function onPick(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) emit('change', file)
  input.value = ''
}

function remove(): void {
  emit('update:modelValue', undefined)
}
</script>

<template>
  <div class="w-full min-w-0">
    <label
      class="mb-1.5 block text-sm font-medium text-ink-muted dark:text-night-muted"
      for="recipe-cover"
    >
      Cover Photo
    </label>

    <div
      class="relative w-full overflow-hidden rounded-2xl border-2 border-dashed border-line-strong bg-surface transition-colors duration-150 dark:border-night-line-strong dark:bg-night-card"
      :class="dragActive ? 'border-accent bg-accent-soft dark:border-accent-night dark:bg-night-card-hover' : ''"
      :style="previewStyle"
      @dragenter="onDragEnter"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <!-- Preview -->
      <img
        v-if="hasPreview && previewUrl"
        :src="previewUrl"
        :alt="`${props.modelValue?.width ?? ''} x ${props.modelValue?.height ?? ''} cover preview`"
        class="absolute inset-0 h-full w-full object-cover"
      />

      <!-- Loading placeholder while the blob resolves -->
      <div
        v-else-if="props.loading"
        class="absolute inset-0 flex items-center justify-center bg-surface-alt text-sm text-ink-subtle dark:bg-night-card-hover/50 dark:text-night-muted"
      >
        Loading cover…
      </div>

      <!-- Drop / pick prompt -->
      <button
        v-else
        type="button"
        class="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center"
        @click="pickInput?.click()"
      >
        <span class="sr-only" id="recipe-cover-prompt-label">
          Add a cover photo by choosing a file or dragging one here
        </span>
        <ImagePlus aria-hidden="true" class="size-8 text-accent dark:text-accent-night" />
        <span class="text-sm font-medium text-ink-muted dark:text-night-ink">
          Add Cover Photo
        </span>
        <span class="text-xs text-ink-subtle dark:text-night-muted">
          Drop an image here or choose a file…
        </span>
      </button>

      <input
        id="recipe-cover"
        ref="pickInput"
        type="file"
        name="cover"
        accept="image/*"
        autocomplete="off"
        class="sr-only"
        @change="onPick"
      />

      <!-- Remove overlay -->
      <div
        v-if="hasPreview"
        class="absolute inset-x-0 bottom-0 flex justify-end bg-gradient-to-t from-ink/60 to-transparent p-2"
      >
        <BaseIconButton
          label="Remove Cover Photo"
          variant="light"
          @click="remove"
        >
          <Trash2 aria-hidden="true" class="size-4" />
        </BaseIconButton>
      </div>
    </div>
  </div>
</template>
