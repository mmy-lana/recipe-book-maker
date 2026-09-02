import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

export interface UseFocusTrapOptions {
  /** Called when Escape is pressed while the trap is the active (topmost) one. */
  onEscape?: () => void
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

let activeTrapCount = 0

/**
 * Keyboard focus containment for modal surfaces (lightbox, confirm dialog).
 *
 * Auto-activates as soon as `container` is populated (the component mounts),
 * cycles Tab/Shift+Tab among focusable descendants, fires `onEscape` for the
 * topmost trap only, and restores focus to the previously focused element on
 * unmount.
 */
export function useFocusTrap(container: Ref<HTMLElement | null>, options: UseFocusTrapOptions = {}) {
  const previousFocus = ref<HTMLElement | null>(null)
  let myTrapCount = 0

  function focusableElements(): HTMLElement[] {
    const root = container.value
    if (!root) return []
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    )
  }

  function isTopmost(): boolean {
    return myTrapCount !== 0 && myTrapCount === activeTrapCount
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (!isTopmost()) return
    if (event.key === 'Escape') {
      event.preventDefault()
      options.onEscape?.()
      return
    }
    if (event.key !== 'Tab') return
    const focusables = focusableElements()
    if (focusables.length === 0) {
      event.preventDefault()
      container.value?.focus()
      return
    }
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const active = document.activeElement
    const containsActive = container.value?.contains(active) ?? false
    if (event.shiftKey) {
      if (active === first || !containsActive) {
        event.preventDefault()
        last.focus()
      }
    } else if (active === last || !containsActive) {
      event.preventDefault()
      first.focus()
    }
  }

  function activate(): void {
    const root = container.value
    if (!root) return
    previousFocus.value =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    activeTrapCount += 1
    myTrapCount = activeTrapCount
    document.addEventListener('keydown', handleKeydown)
    const focusables = focusableElements()
    if (focusables.length > 0) {
      focusables[0].focus()
    } else {
      root.setAttribute('tabindex', '-1')
      root.focus()
    }
  }

  function deactivate(): void {
    document.removeEventListener('keydown', handleKeydown)
    if (myTrapCount === activeTrapCount) {
      activeTrapCount -= 1
    }
    myTrapCount = 0
    previousFocus.value?.focus()
    previousFocus.value = null
  }

  watch(container, (root) => {
    if (root) activate()
    else deactivate()
  })

  onBeforeUnmount(() => {
    if (myTrapCount !== 0) deactivate()
  })

  return { container, activate, deactivate }
}
