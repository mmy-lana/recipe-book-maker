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
    <legend class="mb-2 text-sm font-medium text-stone-700 dark:text-zinc-300">
      Difficulty
    </legend>
    <div class="flex flex-wrap gap-2">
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
          class="inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-150 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-amber-600 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-stone-50 dark:peer-focus-visible:ring-amber-400 dark:peer-focus-visible:ring-offset-zinc-950"
          :class="
            modelValue === difficulty
              ? 'border-transparent bg-emerald-700 text-white shadow-sm dark:bg-emerald-400 dark:text-zinc-950 dark:shadow-glow-emerald'
              : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'
          "
        >
          {{ labels[difficulty] }}
        </span>
      </label>
    </div>
  </fieldset>
</template>
