<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, X } from 'lucide-vue-next'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  clear: []
}>()

const inputEl = ref<HTMLInputElement | null>(null)

const hasValue = computed(() => props.modelValue.length > 0)

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

function clear(): void {
  emit('update:modelValue', '')
  emit('clear')
  inputEl.value?.focus()
}
</script>

<template>
  <form role="search" class="relative w-full min-w-0" @submit.prevent="clear">
    <label for="recipe-search" class="sr-only">Search recipes</label>
    <Search
      aria-hidden="true"
      class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500"
    />
    <input
      id="recipe-search"
      ref="inputEl"
      :value="props.modelValue"
      type="search"
      name="q"
      autocomplete="off"
      placeholder="Search titles, ingredients…"
      class="h-11 w-full min-w-0 rounded-full border border-stone-300 bg-white pl-10 pr-12 text-sm text-stone-900 shadow-sm placeholder:text-stone-400 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2 focus:ring-offset-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-amber-400 dark:focus:ring-offset-zinc-950"
      @input="onInput"
    />
    <BaseIconButton
      v-if="hasValue"
      label="Clear Search"
      class="absolute right-0 top-0"
      @click="clear"
    >
      <X aria-hidden="true" class="size-4" />
    </BaseIconButton>
  </form>
</template>
