// src/composables/useTheme.ts
import { useDark, usePreferredDark, useToggle } from '@vueuse/core'

const isDark = useDark({ storageKey: 'rbm-theme' }) // 'dark' | 'light' in LS; null -> system
const isSystemDark = usePreferredDark()
const toggleDark = useToggle(isDark)

export function useTheme() {
  return { isDark, isSystemDark, toggleDark }
}
