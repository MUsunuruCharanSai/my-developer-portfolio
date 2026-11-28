import { promises as fs } from "fs"
import path from "path"
import type { Comment } from "@/lib/comment-types"

export type { Comment }

const DATA_FILE = path.join(process.cwd(), "data", "comments.json")
const TMP_FILE = path.join("/tmp", "portfolio-comments.json")

async function readJsonFile(file: string): Promise<Comment[]> {
  try {
    const raw = await fs.readFile(file, "utf8")
    const parsed = JSON.parse(raw) as Comment[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function sortComments(comments: Comment[]) {
  return [...comments].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
}

function mergeById(...lists: Comment[][]) {
  const map = new Map<string, Comment>()
  for (const list of lists) {
    for (const item of list) map.set(item.id, item)
  }
  return sortComments([...map.values()])
}

async function writeComments(comments: Comment[]) {
  const payload = JSON.stringify(sortComments(comments), null, 2)
  if (process.env.VERCEL) {
    await fs.writeFile(TMP_FILE, payload, "utf8")
  } else {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true })
    await fs.writeFile(DATA_FILE, payload, "utf8")
  }
}

export async function readComments(): Promise<Comment[]> {
  const bundled = await readJsonFile(DATA_FILE)
  if (process.env.VERCEL) {
    const runtime = await readJsonFile(TMP_FILE)
    return mergeById(bundled, runtime)
  }
  return sortComments(bundled)
}

export async function addComment(
  input: Omit<Comment, "id" | "createdAt">
): Promise<Comment> {
  const comment: Comment = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name: input.name.trim(),
    roleCompany: input.roleCompany.trim(),
    description: input.description.trim(),
    createdAt: new Date().toISOString(),
    ...(input.photo ? { photo: input.photo } : {}),
  }

  const existing = await readComments()
  await writeComments(mergeById([comment], existing))
  return comment
}

export async function updateComment(
  id: string,
  input: Partial<Omit<Comment, "id" | "createdAt">>
): Promise<Comment | null> {
  const existing = await readComments()
  const index = existing.findIndex((item) => item.id === id)
  if (index === -1) return null

  const current = existing[index]
  const updated: Comment = {
    ...current,
    name: input.name !== undefined ? input.name.trim() : current.name,
    roleCompany: input.roleCompany !== undefined ? input.roleCompany.trim() : current.roleCompany,
    description: input.description !== undefined ? input.description.trim() : current.description,
  }

  if (input.photo !== undefined) {
    if (input.photo) updated.photo = input.photo
    else delete updated.photo
  }

  const next = [...existing]
  next[index] = updated
  await writeComments(next)
  return updated
}

export async function deleteComment(id: string): Promise<boolean> {
  const existing = await readComments()
  const next = existing.filter((item) => item.id !== id)
  if (next.length === existing.length) return false
  await writeComments(next)
  return true
}
