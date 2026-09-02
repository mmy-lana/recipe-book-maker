import { del, get, set } from 'idb-keyval'
import { imageKey } from './idb'
import type { StorageMode } from '@/types/recipe'

export async function putImage(mode: StorageMode, recipeId: string, blob: Blob): Promise<void> {
  if (mode !== 'idb') return // images never go to localStorage
  await set(imageKey(recipeId), blob)
}

export async function getImage(mode: StorageMode, recipeId: string): Promise<Blob | null> {
  if (mode !== 'idb') return null
  try {
    const blob = await get<Blob>(imageKey(recipeId))
    return blob ?? null
  } catch {
    return null
  }
}

export async function deleteImage(mode: StorageMode, recipeId: string): Promise<void> {
  if (mode !== 'idb') return
  try {
    await del(imageKey(recipeId))
  } catch {
    // ignore — deleting a missing key is a no-op
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, base64] = dataUrl.split(',')
  const mime = meta.match(/data:(.*?);/)?.[1] ?? 'image/png'
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new Blob([bytes], { type: mime })
}
