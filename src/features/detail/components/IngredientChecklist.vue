<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RotateCcw } from 'lucide-vue-next'
import type { Ingredient } from '@/types/recipe'
import BaseCheckbox from '@/components/atoms/BaseCheckbox.vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import { formatAmount, scaleAmount } from '@/lib/fractions'

const props = defineProps<{
  recipeId: string
  ingredients: Ingredient[]
  multiplier: number
}>()

const checked = ref<Set<string>>(new Set())

watch(
  () => props.recipeId,
  () => {
    checked.value = new Set()
  },
)

const checkedCount = computed(() => checked.value.size)
const allChecked = computed(() => props.ingredients.length > 0 && checkedCount.value === props.ingredients.length)
const hasChecks = computed(() => checkedCount.value > 0)

function toggle(id: string): void {
  const next = new Set(checked.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  checked.value = next
}

function clearChecks(): void {
  checked.value = new Set()
}

function amountText(ingredient: Ingredient): string {
  if (ingredient.amount === null) return ''
  return formatAmount(scaleAmount(ingredient.amount, props.multiplier), ingredient.unit)
}
</script>

<template>
  <section aria-label="Ingredients checklist" class="print-checklist min-w-0">
    <div class="flex items-center justify-between gap-3">
      <h3 class="font-display text-lg text-ink dark:text-night-ink">
        Ingredients
      </h3>
      <BaseButton
        v-if="hasChecks"
        variant="ghost"
        class="h-10 min-h-10 px-3 text-sm"
        @click="clearChecks"
      >
        <RotateCcw aria-hidden="true" class="mr-1.5 size-3.5" />
        Clear Checks
      </BaseButton>
    </div>

    <ul class="mt-1 divide-y divide-surface-alt dark:divide-night-line">
      <li v-for="(ingredient, index) in props.ingredients" :key="ingredient.id">
        <BaseCheckbox
          :id="`detail-ingredient-${index}`"
          :model-value="checked.has(ingredient.id)"
          strike-checked
          data-print="hide"
          @update:model-value="toggle(ingredient.id)"
        >
          <template v-if="ingredient.amount === null">
            <em class="not-italic text-ink-subtle dark:text-night-subtle">to taste</em>
            <span class="ml-1">{{ ingredient.name }}</span>
          </template>
          <template v-else>
            <strong class="font-semibold tabular-nums">{{ amountText(ingredient) }}</strong>
            <template v-if="ingredient.unit !== ''">
              <span class="ml-1 text-ink-subtle dark:text-night-muted">{{ ingredient.unit }}</span>
            </template>
            <span class="ml-1">{{ ingredient.name }}</span>
          </template>
        </BaseCheckbox>
      </li>
    </ul>

    <p class="sr-only" aria-live="polite">
      {{ checkedCount }} of {{ props.ingredients.length }} ingredients checked
      <template v-if="allChecked">— all set</template>
    </p>
  </section>
</template>
