<script setup lang="ts">
import { computed } from 'vue'
import { Moon, Sun } from 'lucide-vue-next'
import BaseIconButton from '@/components/atoms/BaseIconButton.vue'
import { useTheme } from '@/composables/useTheme'

const { isDark, toggleDark } = useTheme()

const label = computed(() =>
  isDark.value ? 'Switch to light theme' : 'Switch to dark theme',
)
</script>

<template>
  <BaseIconButton
    :label="label"
    :active="isDark"
    variant="ghost"
    @click="toggleDark()"
  >
    <Sun v-if="isDark" class="size-5" aria-hidden="true" />
    <Moon v-else class="size-5" aria-hidden="true" />
  </BaseIconButton>
</template>
