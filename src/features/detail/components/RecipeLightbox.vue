<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useScrollLock } from '@vueuse/core'
import { Heart, Pencil, Printer, Trash2, X } from 'lucide-vue-next'
import type { Recipe } from '@/types/recipe'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import MetaPanel from './MetaPanel.vue'
import ServingScaler from './ServingScaler.vue'
import IngredientChecklist from './IngredientChecklist.vue'
import { useFocusTrap } from '@/composables/useFocusTrap'

const props = defineProps<{
  recipe: Recipe
  imageSrc: string | null
}>()

const emit = defineEmits<{
  close: []
  toggleFavorite: []
  edit: []
  delete: []
  print: []
}>()

const multiplier = ref(1)
const panel = ref<HTMLElement | null>(null)

useFocusTrap(panel, {
  onEscape: () => emit('close'),
})

const lockBody = useScrollLock(document.body)

onMounted(() => {
  lockBody.value = true
})

onBeforeUnmount(() => {
  lockBody.value = false
})

function onBackdropClick(event: MouseEvent): void {
  if (event.target === event.currentTarget) emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-[60] overflow-hidden md:flex md:items-center md:justify-center md:p-6">
      <div
        class="absolute inset-0 bg-ink/60 backdrop-blur-[2px] dark:bg-night/75"
        @click="onBackdropClick"
      />
      <section
        ref="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recipe-lightbox-title"
        class="print-article relative flex h-full w-full flex-col overflow-hidden bg-surface shadow-card motion-safe:animate-scale-in dark:bg-night-alt dark:shadow-card-dark md:h-auto md:max-h-[88svh] md:max-w-2xl md:rounded-3xl lg:max-w-5xl"
      >
        <!-- Sticky top bar -->
        <div class="sticky top-0 z-20 flex items-center gap-1 border-b border-line bg-surface/95 px-2 py-1 backdrop-blur dark:border-night-line-soft dark:bg-night-alt/95">
          <BaseIconButton
            :label="
              props.recipe.favorite
                ? `Unfavorite ${props.recipe.title}`
                : `Favorite ${props.recipe.title}`
            "
            :active="props.recipe.favorite"
            data-print="hide"
            @click="emit('toggleFavorite')"
          >
            <Heart aria-hidden="true" class="size-5" />
          </BaseIconButton>
          <h2
            id="recipe-lightbox-title"
            class="min-w-0 flex-1 truncate px-1 font-display text-lg text-ink dark:text-night-ink"
          >
            {{ props.recipe.title }}
          </h2>
          <BaseIconButton label="Print Recipe" data-print="hide" @click="emit('print')">
            <Printer aria-hidden="true" class="size-5" />
          </BaseIconButton>
          <BaseIconButton label="Close Recipe" data-print="hide" @click="emit('close')">
            <X aria-hidden="true" class="size-5" />
          </BaseIconButton>
        </div>

        <!-- Scrollable body -->
        <div
          class="print-scroll flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] lg:grid lg:grid-cols-5 lg:overflow-hidden lg:pb-0"
        >
          <!-- Photo column -->
          <div
            class="relative w-full bg-surface-alt dark:bg-night-card lg:col-span-2 lg:overflow-y-auto lg:overscroll-contain"
          >
            <img
              v-if="props.imageSrc && props.recipe.image"
              :src="props.imageSrc"
              :width="props.recipe.image.width"
              :height="props.recipe.image.height"
              :alt="`${props.recipe.title} — cover photo`"
              class="h-auto w-full"
            />
            <div
              v-else-if="props.recipe.image"
              class="aspect-[4/5] w-full animate-pulse bg-surface-sunken/70 dark:bg-night-card-hover/60"
              aria-hidden="true"
            />
            <div
              v-else
              class="flex aspect-[4/5] w-full flex-col justify-between bg-accent-soft p-6 text-accent-deep dark:bg-night-card dark:text-accent-night-soft-ink"
            >
              <span class="text-xs font-semibold uppercase tracking-wide opacity-70">
                No cover photo
              </span>
              <p class="font-display text-3xl text-balance">{{ props.recipe.title }}</p>
            </div>
          </div>

          <!-- Information column -->
          <div
            class="flex min-w-0 flex-1 flex-col gap-6 p-5 lg:col-span-3 lg:overflow-y-auto lg:overscroll-contain lg:px-6 lg:py-6"
          >
            <MetaPanel :recipe="props.recipe" />

            <section
              aria-labelledby="shopping-heading"
              class="rounded-2xl border border-line bg-surface/70 p-4 dark:border-night-line-soft dark:bg-night-card/40"
            >
              <h3 id="shopping-heading" class="sr-only">
                Shopping list and scaling
              </h3>
              <div data-print="hide">
                <ServingScaler
                  :servings="props.recipe.servings"
                  :multiplier="multiplier"
                  @update:multiplier="(value) => (multiplier = value)"
                />
              </div>
              <div class="mt-3" data-print="show">
                <IngredientChecklist
                  :key="props.recipe.id"
                  :recipe-id="props.recipe.id"
                  :ingredients="props.recipe.ingredients"
                  :multiplier="multiplier"
                />
              </div>
            </section>

            <section aria-labelledby="steps-heading">
              <h3
                id="steps-heading"
                class="font-display text-lg text-ink dark:text-night-ink"
              >
                Directions
              </h3>
              <ol class="print-steps mt-3 space-y-3.5">
                <li
                  v-for="(step, index) in props.recipe.steps"
                  :key="step.id"
                  class="flex gap-3 text-sm leading-6 text-ink-muted dark:text-night-muted"
                >
                  <span
                    class="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-strong text-xs font-bold text-white dark:bg-accent-night dark:text-night"
                    aria-hidden="true"
                  >
                    {{ index + 1 }}
                  </span>
                  <p class="min-w-0 text-pretty">{{ step.text }}</p>
                </li>
              </ol>
            </section>

            <footer
              class="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-4 dark:border-night-line-soft"
              data-print="hide"
            >
              <BaseButton variant="primary" @click="emit('edit')">
                <Pencil aria-hidden="true" class="mr-1.5 size-4" />
                Edit Recipe
              </BaseButton>
              <BaseButton variant="danger" @click="emit('delete')">
                <Trash2 aria-hidden="true" class="mr-1.5 size-4" />
                Delete Recipe
              </BaseButton>
              <BaseButton variant="secondary" @click="emit('print')">
                <Printer aria-hidden="true" class="mr-1.5 size-4" />
                Print Recipe
              </BaseButton>
            </footer>
          </div>
        </div>
      </section>
    </div>
  </Teleport>
</template>
