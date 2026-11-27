<script setup lang="ts">
import type { Component } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'

defineProps<{
  icon?: Component
  title: string
  body?: string
  primaryLabel?: string
  secondaryLabel?: string
}>()

defineEmits<{
  primary: []
  secondary: []
}>()
</script>

<template>
  <div
    class="flex w-full flex-col items-start gap-1 rounded-card border border-dashed border-line-strong bg-surface/60 p-6 sm:items-center sm:text-center dark:border-night-line-strong dark:bg-night-alt/40"
  >
    <component :is="icon" v-if="icon" aria-hidden="true" class="mb-3 size-8 text-accent dark:text-accent-night" />
    <h2 class="font-display text-xl text-ink dark:text-night-ink">{{ title }}</h2>
    <p v-if="body" class="max-w-md text-sm leading-6 text-ink-muted dark:text-night-muted">
      {{ body }}
    </p>
    <div class="mt-4 flex w-full flex-wrap items-center gap-3 sm:w-auto sm:justify-center">
      <BaseButton
        v-if="primaryLabel"
        variant="primary"
        class="flex-1 sm:flex-none"
        @click="$emit('primary')"
      >
        {{ primaryLabel }}
      </BaseButton>
      <BaseButton
        v-if="secondaryLabel"
        variant="secondary"
        class="flex-1 sm:flex-none"
        @click="$emit('secondary')"
      >
        {{ secondaryLabel }}
      </BaseButton>
    </div>
  </div>
</template>
