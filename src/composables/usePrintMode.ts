import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Forces print output to always be light, regardless of the app's theme.
 * On beforeprint it removes the `.dark` class from <html>, then restores it
 * after printing (or when the print media query deactivates). This only affects
 * the print output, never the on-screen appearance.
 */
export function usePrintMode(): void {
  const html = document.documentElement
  let wasDark = false

  function enable(): void {
    if (html.classList.contains('dark')) {
      wasDark = true
      html.classList.remove('dark')
    }
  }

  function restore(): void {
    if (wasDark) {
      html.classList.add('dark')
      wasDark = false
    }
  }

  function onBeforePrint(): void {
    enable()
  }

  function onAfterPrint(): void {
    restore()
  }

  const mql = window.matchMedia('print')
  function onMqlChange(event: MediaQueryListEvent): void {
    if (!event.matches) restore()
  }

  onMounted(() => {
    window.addEventListener('beforeprint', onBeforePrint)
    window.addEventListener('afterprint', onAfterPrint)
    mql.addEventListener('change', onMqlChange)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('beforeprint', onBeforePrint)
    window.removeEventListener('afterprint', onAfterPrint)
    mql.removeEventListener('change', onMqlChange)
  })
}
