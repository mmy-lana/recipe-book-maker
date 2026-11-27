<script setup lang="ts">
import { computed } from 'vue'
import { Clock, Gauge, Users } from 'lucide-vue-next'
import type { Recipe } from '@/types/recipe'
import { CATEGORY_LABELS } from '@/types/recipe'
import MetaPill from '@/components/molecules/MetaPill.vue'
import BaseBadge from '@/components/atoms/BaseBadge.vue'

const props = defineProps<{
  recipe: Recipe
}>()

const difficultyLabel = computed(
  () => props.recipe.difficulty.charAt(0).toUpperCase() + props.recipe.difficulty.slice(1),
)
</script>

<template>
  <div class="min-w-0">
    <p class="text-pretty text-sm leading-6 text-ink-muted dark:text-night-muted">
      {{ props.recipe.description }}
    </p>

    <div class="mt-4 flex flex-wrap items-center gap-1.5">
      <MetaPill
        :icon="Clock"
        :label="`${props.recipe.cookTimeMinutes}\u00A0min`"
      />
      <MetaPill :icon="Gauge" :label="difficultyLabel" />
      <MetaPill :icon="Users" :label="`Serves ${props.recipe.servings}`" />
    </div>

    <div class="mt-3 flex flex-wrap items-center gap-1.5">
      <BaseBadge tone="amber" class="font-semibold">
        {{ CATEGORY_LABELS[props.recipe.category] }}
      </BaseBadge>
      <BaseBadge v-for="tag in props.recipe.tags" :key="tag" tone="neutral">
        {{ tag }}
      </BaseBadge>
    </div>
  </div>
</template>
