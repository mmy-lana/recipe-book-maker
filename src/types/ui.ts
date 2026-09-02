export interface Toast {
  id: string
  kind: 'info' | 'success' | 'error'
  message: string
}

export interface ConfirmRequest {
  id: string
  title: string
  body: string
  confirmLabel: string
  tone: 'default' | 'danger'
}
