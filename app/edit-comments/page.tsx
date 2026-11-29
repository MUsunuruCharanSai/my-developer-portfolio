"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowLeft, Pencil, Trash2, Upload, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import SectionHeader from "../components/SectionHeader"
import CommentCard from "../components/CommentCard"
import { compressImage } from "@/lib/comment-client"
import type { Comment } from "@/lib/comment-types"

const EditCommentsPage = () => {
  const { toast } = useToast()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [roleCompany, setRoleCompany] = useState("")
  const [description, setDescription] = useState("")
  const [photo, setPhoto] = useState<string | undefined>()
  const [photoName, setPhotoName] = useState("")

  const loadComments = async () => {
    try {
      const res = await fetch("/api/comments", { cache: "no-store" })
      const data = await res.json()
      setComments(Array.isArray(data.comments) ? (data.comments as Comment[]) : [])
    } catch {
      setComments([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadComments()
  }, [])

  const startEdit = (comment: Comment) => {
    setEditingId(comment.id)
    setName(comment.name)
    setRoleCompany(comment.roleCompany)
    setDescription(comment.description)
    setPhoto(comment.photo)
    setPhotoName(comment.photo ? "Current photo" : "")
  }

  const cancelEdit = () => {
    setEditingId(null)
    setName("")
    setRoleCompany("")
    setDescription("")
    setPhoto(undefined)
    setPhotoName("")
  }

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please choose an image.", variant: "destructive" })
      return
    }

    try {
      const dataUrl = await compressImage(file)
      setPhoto(dataUrl)
      setPhotoName(file.name)
    } catch {
      toast({ title: "Photo error", description: "Could not process that image.", variant: "destructive" })
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingId) return
    setSaving(true)

    try {
      const res = await fetch("/api/comments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name,
          roleCompany,
          description,
          photo: photo || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Could not update comment")

      const updated = data.comment as Comment
      setComments((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      cancelEdit()
      toast({ title: "Updated", description: "Comment saved." })
    } catch (error) {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this comment?")) return
    setDeletingId(id)

    try {
      const res = await fetch("/api/comments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Could not delete comment")

      setComments((prev) => prev.filter((item) => item.id !== id))
      if (editingId === id) cancelEdit()
      toast({ title: "Deleted", description: "Comment removed." })
    } catch (error) {
      toast({
        title: "Delete failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="section-shell pt-28">
      <div className="page-wrap">
        <Link
          href="/#kind-words"
          className="mb-8 inline-flex items-center text-sm text-[#c4b48f] transition-colors hover:text-[#e8c547]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to portfolio
        </Link>

        <SectionHeader eyebrow="Admin" title="Edit Comments" />

        {editingId && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface surface-glow mb-8 p-7 sm:p-9"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <h3 className="text-2xl font-medium text-[#f7f1e4]">Edit comment</h3>
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg border border-[#d4af37]/25 p-2 text-[#c4b48f] transition-colors hover:text-[#e8c547]"
                aria-label="Cancel edit"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs uppercase tracking-[0.16em] text-[#c4b48f]">Name</label>
                <Input
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 w-full rounded-xl border-[#d4af37]/25 bg-black/40 text-[#f7f1e4]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs uppercase tracking-[0.16em] text-[#c4b48f]">
                  Photo <span className="normal-case tracking-normal text-[#8f846c]">(Optional)</span>
                </label>
                <label className="flex h-12 cursor-pointer items-center justify-between rounded-xl border border-[#d4af37]/25 bg-black/40 px-4 text-sm text-[#c4b48f] transition-colors hover:border-[#e8c547]/45 hover:text-[#e8c547]">
                  <span className="truncate">{photoName || "Choose an image"}</span>
                  <Upload className="ml-3 h-4 w-4 shrink-0" />
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                </label>
                {photo && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhoto(undefined)
                      setPhotoName("")
                    }}
                    className="mt-2 text-xs text-[#8f846c] transition-colors hover:text-[#e8c547]"
                  >
                    Remove photo
                  </button>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs uppercase tracking-[0.16em] text-[#c4b48f]">
                  Role &amp; Company
                </label>
                <Input
                  type="text"
                  required
                  maxLength={120}
                  value={roleCompany}
                  onChange={(e) => setRoleCompany(e.target.value)}
                  className="h-12 w-full rounded-xl border-[#d4af37]/25 bg-black/40 text-[#f7f1e4]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs uppercase tracking-[0.16em] text-[#c4b48f]">
                  How would you describe Charan and his work?
                </label>
                <Textarea
                  required
                  minLength={10}
                  maxLength={800}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[150px] rounded-xl border-[#d4af37]/25 bg-black/40 text-[#f7f1e4]"
                />
              </div>

              <button type="submit" className="btn-gold relative z-10 h-12 w-full disabled:opacity-60" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </button>
            </form>
          </motion.div>
        )}

        {loading ? (
          <p className="text-sm text-[#c4b48f]">Loading comments...</p>
        ) : comments.length === 0 ? (
          <div className="surface p-7 text-sm leading-7 text-[#c4b48f]">
            No comments yet. Add one at{" "}
            <Link href="/add-comments" className="text-[#e8c547] hover:underline">
              /add-comments
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="space-y-3">
                <CommentCard comment={comment} />
                <div className="flex flex-wrap gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => startEdit(comment)}
                    className="inline-flex items-center rounded-lg border border-[#d4af37]/30 px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#e8c547] transition-colors hover:bg-[#e8c547]/10"
                  >
                    <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(comment.id)}
                    disabled={deletingId === comment.id}
                    className="inline-flex items-center rounded-lg border border-red-500/30 px-3 py-2 text-xs uppercase tracking-[0.14em] text-red-300 transition-colors hover:bg-red-500/10 disabled:opacity-60"
                  >
                    <Trash2 className="mr-2 h-3.5 w-3.5" />
                    {deletingId === comment.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default EditCommentsPage
