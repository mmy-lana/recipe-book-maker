<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, X } from 'lucide-vue-next'
import type { Toast } from '@/types/ui'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'

defineProps<{
  toasts: Toast[]
}>()

defineEmits<{
  dismiss: [id: string]
}>()

const kindVisuals: Record<Toast['kind'], { icon: typeof Info; iconClass: string; label: string }> = {
  info: { icon: Info, iconClass: 'text-amber-600 dark:text-amber-400', label: 'Notice' },
  success: { icon: CircleCheck, iconClass: 'text-emerald-600 dark:text-emerald-400', label: 'Success' },
  error: { icon: CircleAlert, iconClass: 'text-rose-600 dark:text-rose-400', label: 'Error' },
}
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    class="pointer-events-none fixed inset-x-3 bottom-3 z-[70] flex flex-col items-stretch gap-2 md:inset-x-auto md:bottom-6 md:right-6 md:w-96"
  >
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="pointer-events-auto flex items-start gap-3 rounded-2xl border border-stone-200/80 bg-white p-3 pl-4 shadow-card motion-safe:animate-fade-up dark:border-zinc-700/70 dark:bg-zinc-800 dark:shadow-card-dark"
    >
      <component
        :is="kindVisuals[toast.kind].icon"
        aria-hidden="true"
        class="mt-1 size-4 shrink-0"
        :class="kindVisuals[toast.kind].iconClass"
      />
      <span class="min-w-0 flex-1 text-sm leading-5 text-stone-800 dark:text-zinc-100">
        {{ toast.message }}
      </span>
      <BaseIconButton :label="`Dismiss ${kindVisuals[toast.kind].label.toLowerCase()} message`" @click="$emit('dismiss', toast.id)">
        <X aria-hidden="true" class="size-4" />
      </BaseIconButton>
    </div>
  </div>
</template>
