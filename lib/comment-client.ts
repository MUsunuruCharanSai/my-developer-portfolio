import type { Comment } from "@/lib/comment-types"

export type { Comment }

const LOCAL_KEY = "portfolio-comments-local"

export function getLocalComments(): Comment[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Comment[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveLocalComment(comment: Comment) {
  if (typeof window === "undefined") return
  const next = [comment, ...getLocalComments().filter((item) => item.id !== comment.id)]
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(next))
}

export function mergeComments(server: Comment[], local: Comment[] = getLocalComments()): Comment[] {
  const map = new Map<string, Comment>()
  for (const item of [...server, ...local]) {
    map.set(item.id, item)
  }
  return [...map.values()].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
}

export async function compressImage(file: File, maxSize = 360, quality = 0.72): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Could not process image")
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  return canvas.toDataURL("image/jpeg", quality)
}
