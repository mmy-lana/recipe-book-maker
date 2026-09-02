<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ChefHat } from 'lucide-vue-next'
import EmptyState from '@/components/molecules/EmptyState.vue'

const router = useRouter()
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-16">
    <EmptyState
      :icon="ChefHat"
      title="Page not found"
      body="The page you are looking for does not exist or has moved."
      primary-label="Back to Recipe Book"
      @primary="router.push({ name: 'feed' })"
    />
  </div>
</template>
