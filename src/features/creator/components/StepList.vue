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
    <h2 class="mb-1 font-display text-lg text-ink dark:text-night-ink">
      Directions
    </h2>

    <ul class="flex flex-col gap-2.5">
      <li
        v-for="(step, index) in props.steps"
        :key="step.id"
        class="rounded-xl border border-line bg-surface p-3 shadow-sm dark:border-night-line-strong/70 dark:bg-night-card"
      >
        <div class="flex items-start gap-2">
          <span
            class="mt-2.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-alt text-xs font-bold text-ink-muted dark:bg-night-card-hover dark:text-night-muted"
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
              class="w-full resize-y rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-sm text-ink shadow-sm transition-colors duration-150 placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface dark:border-night-line-strong dark:bg-night-card dark:text-night-ink dark:placeholder:text-night-subtle dark:focus:ring-accent-night dark:focus:ring-offset-night"
              @input="(event) => updateText(index, (event.target as HTMLTextAreaElement).value)"
            />
          </label>
          <div class="flex shrink-0 flex-col gap-1 border-l border-line pl-1 dark:border-night-line-strong">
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
