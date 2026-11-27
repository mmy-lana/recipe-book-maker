<script setup lang="ts">
import { computed } from 'vue'
import { Clock, Gauge, Heart, Pencil, Trash2, Users } from 'lucide-vue-next'
import type { Recipe } from '@/types/recipe'
import { CATEGORY_LABELS } from '@/types/recipe'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import MetaPill from '@/components/molecules/MetaPill.vue'
import BaseBadge from '@/components/atoms/BaseBadge.vue'

const props = defineProps<{
  recipe: Recipe
  imageSrc: string | null
}>()

defineEmits<{
  open: []
  toggleFavorite: []
  edit: []
  delete: []
}>()

const categoryLabel = computed(() => CATEGORY_LABELS[props.recipe.category])
const difficultyLabel = computed(
  () => props.recipe.difficulty.charAt(0).toUpperCase() + props.recipe.difficulty.slice(1),
)
const coverAspectStyle = computed(() => {
  const image = props.recipe.image
  if (!image) return { aspectRatio: '4 / 5' }
  return { aspectRatio: `${image.width} / ${image.height}` }
})
const visibleTags = computed(() => props.recipe.tags.slice(0, 3))
</script>

<template>
  <article class="rbm-card group relative mb-4 break-inside-avoid [transform:translateZ(0)] md:mb-6">
    <button
      type="button"
      class="block w-full min-w-0 rounded-card text-left focus-visible:outline-none"
      @mousedown.prevent
      @click="$emit('open')"
    >
      <div
        class="rbm-card-img relative w-full overflow-hidden rounded-card bg-surface-alt dark:bg-night-card"
        :style="coverAspectStyle"
      >
        <!-- Resolved image -->
        <img
          v-if="props.imageSrc && props.recipe.image"
          :src="props.imageSrc"
          :width="props.recipe.image.width"
          :height="props.recipe.image.height"
          loading="lazy"
          :alt="`${props.recipe.title} — cover photo`"
          class="h-auto w-full"
        />
        <!-- Image known but still loading from storage -->
        <div
          v-else-if="props.recipe.image"
          class="absolute inset-0 animate-pulse bg-surface-sunken/70 dark:bg-night-card-hover/60"
          aria-hidden="true"
        />
        <!-- Typographic cover fallback (no image reference) -->
        <!-- pb-16 keeps the cover title clear of the hover action strip. -->
        <div
          v-else
          class="flex h-full w-full flex-col justify-between bg-accent-soft p-4 pb-16 text-accent-deep dark:bg-night-card dark:text-accent-night-soft-ink"
        >
          <BaseBadge tone="amber" class="self-start">
            {{ categoryLabel }}
          </BaseBadge>
          <h3 class="font-display text-2xl leading-tight text-balance">
            {{ props.recipe.title }}
          </h3>
        </div>
        <!-- Cover badge chips when an image exists -->
        <div class="pointer-events-none absolute inset-x-0 top-0 p-2">
          <div class="flex items-start justify-between gap-2">
            <BaseBadge tone="glass" class="max-w-[70%] truncate">
              {{ categoryLabel }}
            </BaseBadge>
            <BaseBadge v-if="props.recipe.favorite" tone="glass" dot class="shrink-0">
              Favorite
            </BaseBadge>
          </div>
        </div>
      </div>

      <div class="px-1 pb-1 pt-3">
        <h3
          class="line-clamp-2 font-display text-lg leading-snug text-balance text-ink dark:text-night-ink"
        >
          {{ props.recipe.title }}
        </h3>
        <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
          <MetaPill :icon="Clock" :label="`${props.recipe.cookTimeMinutes}\u00A0min`" />
          <MetaPill :icon="Gauge" :label="difficultyLabel" />
          <MetaPill :icon="Users" :label="`Serves ${props.recipe.servings}`" />
        </div>
      </div>
    </button>

    <!-- Desktop hover / keyboard overlay (hidden from coarse pointers) -->
    <!-- The overlay stays click-through so the cover opens the recipe; only
         the action buttons capture pointer events while the overlay shows. -->
    <div
      class="rbm-card-overlay pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden rounded-card opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:hidden"
      :style="coverAspectStyle"
      data-print="hide"
    >
      <div
        class="flex h-full w-full flex-col justify-end bg-gradient-to-t from-ink/75 via-ink/25 to-transparent p-2.5"
      >
        <div class="flex items-end justify-between gap-2">
          <div
            v-if="visibleTags.length > 0"
            class="flex min-w-0 flex-wrap items-center gap-1.5"
          >
            <BaseBadge v-for="tag in visibleTags" :key="tag" tone="glass">
              {{ tag }}
            </BaseBadge>
          </div>
          <div
            class="ml-auto flex shrink-0 items-center gap-1.5 group-hover:pointer-events-auto group-focus-within:pointer-events-auto"
          >
            <BaseIconButton
              :label="
                props.recipe.favorite
                  ? `Unfavorite ${props.recipe.title}`
                  : `Favorite ${props.recipe.title}`
              "
              variant="light"
              :active="props.recipe.favorite"
              @click="$emit('toggleFavorite')"
            >
              <Heart aria-hidden="true" class="size-4.5" />
            </BaseIconButton>
            <BaseIconButton
              :label="`Edit ${props.recipe.title}`"
              variant="light"
              @click="$emit('edit')"
            >
              <Pencil aria-hidden="true" class="size-4.5" />
            </BaseIconButton>
            <BaseIconButton
              :label="`Delete ${props.recipe.title}`"
              variant="light"
              @click="$emit('delete')"
            >
              <Trash2 aria-hidden="true" class="size-4.5" />
            </BaseIconButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Touch fallback action row (coarse pointers / touch) -->
    <div
      class="rbm-card-actions hidden items-center justify-end gap-0.5 px-0.5 pb-0.5 [@media(hover:none)]:flex"
      data-print="hide"
    >
      <BaseIconButton
        :label="
          props.recipe.favorite
            ? `Unfavorite ${props.recipe.title}`
            : `Favorite ${props.recipe.title}`
        "
        :active="props.recipe.favorite"
        @click="$emit('toggleFavorite')"
      >
        <Heart aria-hidden="true" class="size-4.5" />
      </BaseIconButton>
      <BaseIconButton :label="`Edit ${props.recipe.title}`" @click="$emit('edit')">
        <Pencil aria-hidden="true" class="size-4.5" />
      </BaseIconButton>
      <BaseIconButton
        :label="`Delete ${props.recipe.title}`"
        variant="danger"
        @click="$emit('delete')"
      >
        <Trash2 aria-hidden="true" class="size-4.5" />
      </BaseIconButton>
    </div>
  </article>
</template>
