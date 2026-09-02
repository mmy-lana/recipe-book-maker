<script setup lang="ts">
import { ref } from 'vue'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-vue-next'
import type { RecipeStep } from '@/types/recipe'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import BaseButton from '@/components/atoms/BaseButton.vue'

const props = defineProps<{
  steps: RecipeStep[]
}>()

const emit = defineEmits<{
  'update:steps': [value: RecipeStep[]]
  add: []
  remove: [index: number]
  move: [index: number, direction: -1 | 1]
  announce: [message: string]
}>()

const liveMessage = ref('')

function announce(message: string): void {
  liveMessage.value = ''
  requestAnimationFrame(() => {
    liveMessage.value = message
  })
}

function updateText(index: number, text: string): void {
  const next = [...props.steps]
  next[index] = { ...next[index], text }
  emit('update:steps', next)
}

function moveUp(index: number): void {
  if (index === 0) return
  emit('move', index, -1)
  announce('Step order updated')
}

function moveDown(index: number): void {
  if (index === props.steps.length - 1) return
  emit('move', index, 1)
  announce('Step order updated')
}
</script>

<template>
  <div class="w-full min-w-0">
    <h3 class="mb-1 font-display text-lg text-stone-900 dark:text-zinc-100">
      Directions
    </h3>

    <ul class="flex flex-col gap-2.5">
      <li
        v-for="(step, index) in props.steps"
        :key="step.id"
        class="rounded-xl border border-stone-200 bg-white p-3 shadow-sm dark:border-zinc-700/70 dark:bg-zinc-800"
      >
        <div class="flex items-start gap-2">
          <span
            class="mt-2.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-600 dark:bg-zinc-700 dark:text-zinc-300"
            aria-hidden="true"
          >
            {{ index + 1 }}
          </span>
          <label :for="`step-text-${index}`" class="min-w-0 flex-1">
            <span class="sr-only">Step {{ index + 1 }}</span>
            <textarea
              :id="`step-text-${index}`"
              :rows="2"
              :value="step.text"
              autocomplete="off"
              placeholder="Describe this step…"
              class="w-full resize-y rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm transition-colors duration-150 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2 focus:ring-offset-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-amber-400 dark:focus:ring-offset-zinc-950"
              @input="(event) => updateText(index, (event.target as HTMLTextAreaElement).value)"
            />
          </label>
          <div class="flex shrink-0 flex-col gap-1 border-l border-stone-200 pl-1 dark:border-zinc-700">
            <BaseIconButton
              :label="`Move step ${index + 1} up`"
              :disabled="index === 0"
              @click="moveUp(index)"
            >
              <ArrowUp aria-hidden="true" class="size-4" />
            </BaseIconButton>
            <BaseIconButton
              :label="`Move step ${index + 1} down`"
              :disabled="index === props.steps.length - 1"
              @click="moveDown(index)"
            >
              <ArrowDown aria-hidden="true" class="size-4" />
            </BaseIconButton>
            <BaseIconButton
              :label="`Remove step ${index + 1}`"
              variant="danger"
              @click="emit('remove', index)"
            >
              <Trash2 aria-hidden="true" class="size-4" />
            </BaseIconButton>
          </div>
        </div>
      </li>
    </ul>

    <p class="sr-only" aria-live="polite">{{ liveMessage }}</p>

    <BaseButton
      variant="secondary"
      class="mt-3"
      @click="emit('add')"
    >
      <Plus aria-hidden="true" class="mr-1.5 size-4" />
      Add Step
    </BaseButton>
  </div>
</template>
