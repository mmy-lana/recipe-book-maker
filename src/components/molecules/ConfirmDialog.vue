<script setup lang="ts">
import { ref } from 'vue'
import type { ConfirmRequest } from '@/types/ui'
import BaseButton from '@/components/atoms/BaseButton.vue'
import { useFocusTrap } from '@/composables/useFocusTrap'

const props = defineProps<{
  request: ConfirmRequest | null
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const panel = ref<HTMLElement | null>(null)

useFocusTrap(panel, {
  onEscape: () => emit('cancel'),
})

function cancel(): void {
  emit('cancel')
}

function confirm(): void {
  emit('confirm')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.request"
      class="fixed inset-0 z-[65] flex items-end justify-center md:items-center md:p-6"
    >
      <div
        class="absolute inset-0 bg-ink/50 backdrop-blur-[2px] dark:bg-night/70"
        @click="cancel"
      />
      <section
        ref="panel"
        role="alertdialog"
        aria-modal="true"
        :aria-labelledby="`confirm-title-${props.request.id}`"
        :aria-describedby="`confirm-body-${props.request.id}`"
        class="relative w-full rounded-t-3xl border-t border-line bg-surface p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-card motion-safe:animate-scale-in sm:rounded-t-3xl md:max-w-md md:rounded-3xl md:pb-5 dark:border-night-line-strong dark:bg-night-card dark:shadow-card-dark"
      >
        <h2
          :id="`confirm-title-${props.request.id}`"
          class="pr-8 font-display text-lg text-ink dark:text-night-ink"
        >
          {{ props.request.title }}
        </h2>
        <p
          :id="`confirm-body-${props.request.id}`"
          class="mt-1.5 text-sm leading-6 text-ink-muted dark:text-night-muted"
        >
          {{ props.request.body }}
        </p>
        <div class="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <BaseButton variant="secondary" @click="cancel">Cancel</BaseButton>
          <BaseButton
            :variant="props.request.tone === 'danger' ? 'danger' : 'primary'"
            @click="confirm"
          >
            {{ props.request.confirmLabel }}
          </BaseButton>
        </div>
      </section>
    </div>
  </Teleport>
</template>
