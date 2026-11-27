<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { ChevronDown } from 'lucide-vue-next'

export interface SelectOption {
  value: string
  label: string
}

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    labelHidden?: boolean
    options: readonly SelectOption[]
    placeholder?: string
    error?: string | null
    hint?: string | null
    modelValue?: string
  }>(),
  {
    labelHidden: false,
    placeholder: '',
    error: null,
    hint: null,
    modelValue: '',
  },
)

defineOptions({ inheritAttrs: false })

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const attrs = useAttrs()
const selectEl = ref<HTMLSelectElement | null>(null)

const describedBy = computed(() => {
  if (props.error) return `${props.id}-error`
  if (props.hint) return `${props.id}-hint`
  return undefined
})

const selectClass = computed(() =>
  [
    'w-full min-w-0 min-h-11 appearance-none rounded-xl border bg-surface px-3.5 py-2.5 pr-10 text-sm text-ink shadow-sm',
    'transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface dark:focus:ring-accent-night dark:focus:ring-offset-night',
    'dark:bg-night-card dark:text-night-ink',
    props.error
      ? 'border-danger focus:ring-danger dark:border-danger-night dark:focus:ring-danger-night'
      : 'border-line-strong dark:border-night-line-strong',
  ].join(' '),
)

function onChange(event: Event): void {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
}

defineExpose({
  focus: () => selectEl.value?.focus(),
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
    <div class="relative">
      <select
        :id="props.id"
        ref="selectEl"
        v-bind="attrs"
        :name="(attrs.name as string | undefined) ?? props.id"
        :value="props.modelValue"
        :class="selectClass"
        :aria-invalid="props.error ? 'true' : undefined"
        :aria-describedby="describedBy"
        @change="onChange"
      >
        <option v-if="props.placeholder" value="" disabled>
          {{ props.placeholder }}
        </option>
        <option
          v-for="option in props.options"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </option>
      </select>
      <ChevronDown
        aria-hidden="true"
        class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle dark:text-night-subtle"
      />
    </div>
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
