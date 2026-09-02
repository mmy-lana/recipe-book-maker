<script setup lang="ts">
import { ref } from 'vue'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-vue-next'
import type { Ingredient } from '@/types/recipe'
import { COMMON_UNITS } from '@/types/recipe'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import BaseButton from '@/components/atoms/BaseButton.vue'

const props = defineProps<{
  ingredients: Ingredient[]
}>()

const emit = defineEmits<{
  'update:ingredients': [value: Ingredient[]]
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

function updateAmount(index: number, value: string): void {
  const amount = value === '' ? null : Number(value)
  const next = [...props.ingredients]
  next[index] = { ...next[index], amount: Number.isFinite(amount) ? amount : null }
  emit('update:ingredients', next)
}

function updateUnit(index: number, unit: string): void {
  const next = [...props.ingredients]
  next[index] = { ...next[index], unit }
  emit('update:ingredients', next)
}

function updateName(index: number, name: string): void {
  const next = [...props.ingredients]
  next[index] = { ...next[index], name }
  emit('update:ingredients', next)
}

function moveUp(index: number): void {
  if (index === 0) return
  emit('move', index, -1)
  announce('Ingredient order updated')
}

function moveDown(index: number): void {
  if (index === props.ingredients.length - 1) return
  emit('move', index, 1)
  announce('Ingredient order updated')
}
</script>

<template>
  <div class="w-full min-w-0">
    <h3 class="mb-1 font-display text-lg text-stone-900 dark:text-zinc-100">
      Ingredients
    </h3>

    <ul class="flex flex-col gap-2.5">
      <li
        v-for="(ingredient, index) in props.ingredients"
        :key="ingredient.id"
        class="rounded-xl border border-stone-200 bg-white p-3 shadow-sm dark:border-zinc-700/70 dark:bg-zinc-800"
      >
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div class="grid w-full grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-none sm:gap-2">
            <label
              :for="`ingredient-amount-${index}`"
              class="flex flex-col sm:w-16"
            >
              <span class="sr-only">Amount for ingredient {{ index + 1 }}</span>
              <input
                :id="`ingredient-amount-${index}`"
                type="number"
                inputmode="decimal"
                step="any"
                min="0"
                :value="ingredient.amount === null ? '' : ingredient.amount"
                autocomplete="off"
                placeholder="1.5"
                class="h-11 w-full appearance-none rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 shadow-sm transition-colors duration-150 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2 focus:ring-offset-stone-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-amber-400 dark:focus:ring-offset-zinc-950"
                @input="(event) => updateAmount(index, (event.target as HTMLInputElement).value)"
              />
            </label>
            <label :for="`ingredient-unit-${index}`" class="flex flex-col sm:w-20">
              <span class="sr-only">Unit for ingredient {{ index + 1 }}</span>
              <input
                :id="`ingredient-unit-${index}`"
                type="text"
                :value="ingredient.unit"
                autocomplete="off"
                list="common-units"
                placeholder="g"
                class="h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 shadow-sm transition-colors duration-150 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2 focus:ring-offset-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-amber-400 dark:focus:ring-offset-zinc-950"
                @input="(event) => updateUnit(index, (event.target as HTMLInputElement).value)"
              />
            </label>
          </div>

          <div class="flex min-w-0 flex-1 items-center gap-1">
            <label :for="`ingredient-name-${index}`" class="min-w-0 flex-1">
              <span class="sr-only">Ingredient {{ index + 1 }} name</span>
              <input
                :id="`ingredient-name-${index}`"
                type="text"
                :value="ingredient.name"
                autocomplete="off"
                placeholder="Ingredient name…"
                class="h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 shadow-sm transition-colors duration-150 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2 focus:ring-offset-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-amber-400 dark:focus:ring-offset-zinc-950"
                @input="(event) => updateName(index, (event.target as HTMLInputElement).value)"
              />
            </label>
            <BaseIconButton
              :label="`Move ingredient ${index + 1} up`"
              :disabled="index === 0"
              @click="moveUp(index)"
            >
              <ArrowUp aria-hidden="true" class="size-4" />
            </BaseIconButton>
            <BaseIconButton
              :label="`Move ingredient ${index + 1} down`"
              :disabled="index === props.ingredients.length - 1"
              @click="moveDown(index)"
            >
              <ArrowDown aria-hidden="true" class="size-4" />
            </BaseIconButton>
            <BaseIconButton
              :label="`Remove ingredient ${index + 1}`"
              variant="danger"
              @click="emit('remove', index)"
            >
              <Trash2 aria-hidden="true" class="size-4" />
            </BaseIconButton>
          </div>
        </div>
      </li>
    </ul>

    <datalist id="common-units">
      <option v-for="unit in COMMON_UNITS" :key="unit" :value="unit" />
    </datalist>

    <p class="sr-only" aria-live="polite">{{ liveMessage }}</p>

    <BaseButton
      variant="secondary"
      class="mt-3"
      @click="emit('add')"
    >
      <Plus aria-hidden="true" class="mr-1.5 size-4" />
      Add Ingredient
    </BaseButton>
  </div>
</template>
