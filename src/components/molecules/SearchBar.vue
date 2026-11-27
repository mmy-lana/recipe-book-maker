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
  <form role="search" class="relative w-full min-w-0" @submit.prevent>
    <label for="recipe-search" class="sr-only">Search recipes</label>
    <Search
      aria-hidden="true"
      class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-subtle dark:text-night-subtle"
    />
    <input
      id="recipe-search"
      ref="inputEl"
      :value="props.modelValue"
      type="search"
      name="q"
      autocomplete="off"
      placeholder="Search titles, ingredients…"
      class="h-11 w-full min-w-0 rounded-full border border-line-strong bg-surface pl-10 pr-12 text-sm text-ink shadow-sm placeholder:text-ink-subtle transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface dark:border-night-line-strong dark:bg-night-card dark:text-night-ink dark:placeholder:text-night-subtle dark:focus:ring-accent-night dark:focus:ring-offset-night"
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
