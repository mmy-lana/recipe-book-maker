import { ref } from 'vue'
import { defineStore } from 'pinia'

export interface ToastItem {
  id: string
  kind: 'info' | 'success' | 'error'
  message: string
}

let toastSeq = 0

export const useUiStore = defineStore('ui', () => {
  const toasts = ref<ToastItem[]>([])
  const activeRecipeId = ref<string | null>(null)

  const confirmRequest = ref<{
    id: string
    title: string
    body: string
    confirmLabel: string
    tone: 'default' | 'danger'
    onConfirm: () => void
    onCancel?: () => void
  } | null>(null)

  function pushToast(kind: ToastItem['kind'], message: string, timeout = 4200): void {
    toastSeq += 1
    const id = `toast-${toastSeq}-${Date.now()}`
    toasts.value.push({ id, kind, message })
    window.setTimeout(() => dismissToast(id), timeout)
  }

  function dismissToast(id: string): void {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  function openRecipe(id: string): void {
    activeRecipeId.value = id
  }

  function closeRecipe(): void {
    activeRecipeId.value = null
  }

  function askConfirm(options: {
    title: string
    body: string
    confirmLabel: string
    tone?: 'default' | 'danger'
    onConfirm: () => void
    onCancel?: () => void
  }): void {
    toastSeq += 1
    confirmRequest.value = {
      id: `confirm-${toastSeq}-${Date.now()}`,
      title: options.title,
      body: options.body,
      confirmLabel: options.confirmLabel,
      tone: options.tone ?? 'default',
      onConfirm: options.onConfirm,
      onCancel: options.onCancel,
    }
  }

  function resolveConfirm(confirmed: boolean): void {
    const request = confirmRequest.value
    if (!request) return
    confirmRequest.value = null
    if (confirmed) request.onConfirm()
    else request.onCancel?.()
  }

  return {
    toasts,
    activeRecipeId,
    confirmRequest,
    pushToast,
    dismissToast,
    openRecipe,
    closeRecipe,
    askConfirm,
    resolveConfirm,
  }
})
