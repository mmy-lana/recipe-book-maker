<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'

const props = withDefaults(
  defineProps<{
    id: string
    label?: string
    labelHidden?: boolean
    disabled?: boolean
    modelValue?: boolean
    /** Applies line-through + muted text to the row content when checked. */
    strikeChecked?: boolean
  }>(),
  {
    label: '',
    labelHidden: false,
    disabled: false,
    modelValue: false,
    strikeChecked: false,
  },
)

defineOptions({ inheritAttrs: false })

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
const attrs = useAttrs()
const inputEl = ref<HTMLInputElement | null>(null)

const inputClass = computed(() =>
  [
    'mt-0.5 size-4 shrink-0 cursor-pointer rounded border-stone-300',
    'text-amber-700 focus:ring-amber-600',
    'dark:border-zinc-600 dark:bg-zinc-800 dark:text-amber-500 dark:focus:ring-amber-400',
    'focus:ring-2 focus:ring-offset-2 focus:ring-offset-stone-50 dark:focus:ring-offset-zinc-950',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ].join(' '),
)

const contentClass = computed(() =>
  [
    'min-w-0 flex-1 text-sm leading-6 text-stone-800 dark:text-zinc-100',
    'transition-colors duration-150',
    props.modelValue && props.strikeChecked
      ? 'text-stone-400 line-through decoration-stone-300 dark:text-zinc-500 dark:decoration-zinc-600'
      : '',
  ].join(' '),
)

function onChange(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.checked)
}

defineExpose({
  focus: () => inputEl.value?.focus(),
})
</script>

<template>
  <label
    :for="props.id"
    class="flex w-full min-w-0 cursor-pointer items-start gap-3 rounded-xl py-2.5"
    :class="props.disabled ? 'cursor-not-allowed opacity-60' : ''"
  >
    <input
      :id="props.id"
      ref="inputEl"
      v-bind="attrs"
      type="checkbox"
      :name="(attrs.name as string | undefined) ?? props.id"
      :checked="props.modelValue"
      :disabled="props.disabled"
      :class="inputClass"
      @change="onChange"
    />
    <span :class="contentClass">
      <span v-if="props.labelHidden" class="sr-only">{{ props.label }}</span>
      <slot>{{ props.label }}</slot>
    </span>
  </label>
</template>
