<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    labelHidden?: boolean
    error?: string | null
    hint?: string | null
    modelValue?: string
    inputClass?: string
  }>(),
  {
    labelHidden: false,
    error: null,
    hint: null,
    modelValue: '',
    inputClass: '',
  },
)

defineOptions({ inheritAttrs: false })

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const attrs = useAttrs()
const inputEl = ref<HTMLInputElement | null>(null)

const describedBy = computed(() => {
  if (props.error) return `${props.id}-error`
  if (props.hint) return `${props.id}-hint`
  return undefined
})

const computedInputClass = computed(() =>
  [
    'w-full min-w-0 min-h-11 rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm',
    'placeholder:text-ink-subtle',
    'transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface dark:focus:ring-accent-night dark:focus:ring-offset-night',
    'dark:bg-night-card dark:text-night-ink dark:placeholder:text-night-subtle',
    props.error
      ? 'border-danger focus:ring-danger dark:border-danger-night dark:focus:ring-danger-night'
      : 'border-line-strong dark:border-night-line-strong',
    props.inputClass,
  ].join(' '),
)

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

defineExpose({
  focus: () => inputEl.value?.focus(),
})
</script>

<template>
  <div class="w-full min-w-0">
    <label
      :for="props.id"
      :class="props.labelHidden ? 'sr-only' : 'mb-1.5 block text-sm font-medium text-ink-muted dark:text-night-muted'"
    >
      {{ props.label }}
    </label>
    <input
      :id="props.id"
      ref="inputEl"
      v-bind="attrs"
      :name="(attrs.name as string | undefined) ?? props.id"
      :value="props.modelValue"
      :class="computedInputClass"
      :aria-invalid="props.error ? 'true' : undefined"
      :aria-describedby="describedBy"
      @input="onInput"
    />
    <p
      v-if="props.error"
      :id="`${props.id}-error`"
      class="mt-1.5 text-sm text-danger dark:text-danger-night"
    >
      {{ props.error }}
    </p>
    <p
      v-else-if="props.hint"
      :id="`${props.id}-hint`"
      class="mt-1.5 text-sm text-ink-subtle dark:text-night-muted"
    >
      {{ props.hint }}
    </p>
  </div>
</template>
