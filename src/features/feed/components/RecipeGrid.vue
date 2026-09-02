<script setup lang="ts">
import type { Recipe } from '@/types/recipe'
import RecipeCard from '@/features/recipe-card/components/RecipeCard.vue'

const props = defineProps<{
  recipes: Recipe[]
  imageSrcs: Readonly<Record<string, string | null>>
}>()

defineEmits<{
  open: [recipe: Recipe]
  toggleFavorite: [recipe: Recipe]
  edit: [recipe: Recipe]
  delete: [recipe: Recipe]
}>()

function staggerDelay(index: number): Record<string, string> {
  return { '--stagger': `${Math.min(index * 40, 320)}ms` }
}
</script>

<template>
  <TransitionGroup
    name="grid-item"
    tag="div"
    class="rbm-masonry columns-1 gap-4 sm:columns-2 md:columns-3 lg:columns-4 md:gap-6"
  >
    <RecipeCard
      v-for="(recipe, index) in props.recipes"
      :key="recipe.id"
      :recipe="recipe"
      :image-src="props.imageSrcs[recipe.id] ?? null"
      :style="staggerDelay(index)"
      @open="$emit('open', recipe)"
      @toggle-favorite="$emit('toggleFavorite', recipe)"
      @edit="$emit('edit', recipe)"
      @delete="$emit('delete', recipe)"
    />
  </TransitionGroup>
</template>

<style>
.grid-item-enter-active {
  animation: rbm-grid-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: var(--stagger, 0ms);
}
.grid-item-leave-active {
  animation: rbm-grid-out 0.18s ease-in both;
}
@keyframes rbm-grid-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes rbm-grid-out {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-6px);
  }
}
</style>
