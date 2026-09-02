/**
 * Collision-resistant id generator. Prefers the platform UUID implementation
 * and falls back to a time/entropy hybrid where crypto.randomUUID is missing.
 */
export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `rbm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
