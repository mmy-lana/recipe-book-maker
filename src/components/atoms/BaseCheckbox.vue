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
    'mt-0.5 size-4 shrink-0 cursor-pointer rounded border-line-strong',
    'text-accent-strong focus:ring-accent',
    'dark:border-night-line-strong dark:bg-night-card dark:text-accent-night dark:focus:ring-accent-night',
    'focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface dark:focus:ring-offset-night',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ].join(' '),
)

const contentClass = computed(() =>
  [
    'min-w-0 flex-1 text-sm leading-6 text-ink dark:text-night-ink',
    'transition-colors duration-150',
    props.modelValue && props.strikeChecked
      ? 'text-ink-subtle line-through decoration-line-strong dark:text-night-subtle dark:decoration-night-line-strong'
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
