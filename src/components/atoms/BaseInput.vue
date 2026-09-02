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
    'w-full min-w-0 min-h-11 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-sm',
    'placeholder:text-stone-400',
    'transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2 focus:ring-offset-stone-50 dark:focus:ring-amber-400 dark:focus:ring-offset-zinc-950',
    'dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500',
    props.error
      ? 'border-rose-400 focus:ring-rose-600 dark:border-rose-500 dark:focus:ring-rose-400'
      : 'border-stone-300 dark:border-zinc-700',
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
      :class="props.labelHidden ? 'sr-only' : 'mb-1.5 block text-sm font-medium text-stone-700 dark:text-zinc-300'"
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
      class="mt-1.5 text-sm text-rose-600 dark:text-rose-400"
    >
      {{ props.error }}
    </p>
    <p
      v-else-if="props.hint"
      :id="`${props.id}-hint`"
      class="mt-1.5 text-sm text-stone-500 dark:text-zinc-400"
    >
      {{ props.hint }}
    </p>
  </div>
</template>
