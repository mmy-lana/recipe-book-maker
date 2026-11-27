<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'

const props = withDefaults(
  defineProps<{
    modelValue: string[]
    suggestions?: string[]
    max?: number
    maxLength?: number
  }>(),
  {
    suggestions: () => [],
    max: 8,
    maxLength: 24,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const inputValue = ref('')
const inputEl = ref<HTMLInputElement | null>(null)
const message = ref<string | null>(null)

const atLimit = computed(() => props.modelValue.length >= props.max)

function commitValue(raw: string): void {
  const tag = raw.trim().replace(/,/g, '').trim()
  if (!tag) return
  if (tag.length > props.maxLength) {
    message.value = `Tags are limited to ${props.maxLength} characters.`
    return
  }
  if (props.modelValue.includes(tag)) {
    message.value = `"${tag}" is already added.`
    return
  }
  if (props.modelValue.length >= props.max) {
    message.value = `You can add up to ${props.max} tags.`
    return
  }
  emit('update:modelValue', [...props.modelValue, tag])
  inputValue.value = ''
  message.value = null
}

function onInput(event: Event): void {
  inputValue.value = (event.target as HTMLInputElement).value
  message.value = null
  if (inputValue.value.endsWith(',') || inputValue.value.endsWith(' ')) {
    commitValue(inputValue.value)
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault()
    commitValue(inputValue.value)
  } else if (event.key === 'Backspace' && inputValue.value === '' && props.modelValue.length > 0) {
    removeTag(props.modelValue[props.modelValue.length - 1])
  }
}

function removeTag(tag: string): void {
  emit(
    'update:modelValue',
    props.modelValue.filter((existing) => existing !== tag),
  )
  message.value = null
  inputEl.value?.focus()
}

const allowedSuggestions = computed(() =>
  props.suggestions.filter((suggestion) => !props.modelValue.includes(suggestion)),
)
</script>

<template>
  <div class="w-full min-w-0">
    <label
      for="recipe-tags"
      class="mb-1.5 block text-sm font-medium text-ink-muted dark:text-night-muted"
    >
      Tags
    </label>
    <div
      class="rounded-xl border border-line-strong bg-surface p-2 shadow-sm transition-colors duration-150 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-surface dark:border-night-line-strong dark:bg-night-card dark:focus-within:ring-accent-night dark:focus-within:ring-offset-night"
    >
      <div class="flex flex-wrap items-center gap-1.5">
        <span
          v-for="tag in props.modelValue"
          :key="tag"
          class="inline-flex items-center gap-1 rounded-full bg-accent-soft pl-2.5 pr-1 py-0.5 text-xs font-medium text-accent-deep dark:bg-accent-night/20 dark:text-accent-night-soft-ink"
        >
          {{ tag }}
          <BaseIconButton
            :label="`Remove tag ${tag}`"
            class="size-5 rounded-full"
            @click="removeTag(tag)"
          >
            <X aria-hidden="true" class="size-3" />
          </BaseIconButton>
        </span>
        <input
          id="recipe-tags"
          ref="inputEl"
          :value="inputValue"
          type="text"
          autocomplete="off"
          :disabled="atLimit"
          :placeholder="
            atLimit
              ? `Max ${props.max} tags`
              : props.modelValue.length > 0
                ? 'Add tag…'
                : 'Add a tag, then press Enter…'
          "
          class="min-h-9 min-w-24 flex-1 border-0 bg-transparent px-2 py-1 text-sm text-ink placeholder:text-ink-subtle focus:outline-none dark:text-night-ink dark:placeholder:text-night-subtle"
          @input="onInput"
          @keydown="onKeydown"
          @blur="commitValue(inputValue)"
        />
      </div>
      <datalist id="recipe-tag-suggestions">
        <option v-for="suggestion in allowedSuggestions" :key="suggestion" :value="suggestion" />
      </datalist>
    </div>
    <p
      v-if="message"
      class="mt-1.5 text-sm text-ink-subtle dark:text-night-muted"
      role="status"
    >
      {{ message }}
    </p>
  </div>
</template>
