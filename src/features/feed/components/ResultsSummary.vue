<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  count: number
}>()

const label = computed(() =>
  props.count === 1 ? '1 recipe' : `${props.count} recipes`,
)
</script>

<template>
  <p
    aria-live="polite"
    class="text-sm tabular-nums text-stone-500 dark:text-zinc-400"
  >
    {{ label }}
  </p>
</template>
