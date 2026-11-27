<script setup lang="ts">
import { DIFFICULTIES, type Difficulty } from '@/types/recipe'

defineProps<{
  modelValue: Difficulty
}>()

defineEmits<{
  'update:modelValue': [value: Difficulty]
}>()

const labels: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
}
</script>

<template>
  <fieldset>
    <legend class="mb-2 text-sm font-medium text-ink-muted dark:text-night-muted">
      Difficulty
    </legend>
    <div class="grid w-full grid-cols-3 gap-2">
      <label
        v-for="difficulty in DIFFICULTIES"
        :key="difficulty"
        class="relative cursor-pointer"
      >
        <input
          type="radio"
          name="recipe-difficulty"
          :value="difficulty"
          :checked="modelValue === difficulty"
          class="peer sr-only"
          @change="$emit('update:modelValue', difficulty)"
        />
        <span
          class="flex h-11 w-full items-center justify-center rounded-lg border text-sm font-medium transition-colors duration-150 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface dark:peer-focus-visible:ring-accent-night dark:peer-focus-visible:ring-offset-night"
          :class="
            modelValue === difficulty
              ? 'border-transparent bg-herb text-white shadow-sm dark:bg-herb-night dark:text-night dark:shadow-glow-herb'
              : 'border-line-strong bg-surface text-ink-muted hover:bg-surface-alt dark:border-night-line-strong dark:bg-night-card dark:text-night-ink dark:hover:bg-night-card-hover'
          "
        >
          {{ labels[difficulty] }}
        </span>
      </label>
    </div>
  </fieldset>
</template>
