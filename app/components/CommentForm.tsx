"use client"

import type React from "react"
import { useState } from "react"
import { Send, Upload } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { compressImage } from "@/lib/comment-client"
import type { Comment } from "@/lib/comment-types"

type CommentFormProps = {
  onSubmitted?: (comment: Comment) => void
  className?: string
}

const CommentForm = ({ onSubmitted, className = "" }: CommentFormProps) => {
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [name, setName] = useState("")
  const [roleCompany, setRoleCompany] = useState("")
  const [description, setDescription] = useState("")
  const [photo, setPhoto] = useState<string | undefined>()
  const [photoName, setPhotoName] = useState("")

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, roleCompany, description, photo }),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Could not save comment")
      }

      const comment = data.comment as Comment
      onSubmitted?.(comment)
      setName("")
      setRoleCompany("")
      setDescription("")
      setPhoto(undefined)
      setPhotoName("")

      toast({
        title: "Thank you!",
        description: "Your comment is now on the site.",
      })
    } catch (error) {
      toast({
        title: "Something went wrong",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      <div>
        <label className="mb-2 block text-xs uppercase tracking-[0.16em] text-[#c4b48f]">Name</label>
        <Input
          type="text"
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="h-12 w-full rounded-xl border-[#d4af37]/25 bg-black/40 text-[#f7f1e4] placeholder:text-[#8f846c]"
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
        <label className="mb-2 block text-xs uppercase tracking-[0.16em] text-[#c4b48f]">Role &amp; Company</label>
        <Input
          type="text"
          required
          maxLength={120}
          value={roleCompany}
          onChange={(e) => setRoleCompany(e.target.value)}
          placeholder="e.g. Engineer at Acme"
          className="h-12 w-full rounded-xl border-[#d4af37]/25 bg-black/40 text-[#f7f1e4] placeholder:text-[#8f846c]"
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
          placeholder="A few lines about Charan and his work..."
          className="min-h-[150px] rounded-xl border-[#d4af37]/25 bg-black/40 text-[#f7f1e4] placeholder:text-[#8f846c]"
        />
      </div>

      <button type="submit" className="btn-gold relative z-10 h-12 w-full disabled:opacity-60" disabled={submitting}>
        {submitting ? (
          "Submitting..."
        ) : (
          <>
            Submit comment <Send className="ml-2 h-4 w-4" />
          </>
        )}
      </button>
    </form>
  )
}

export default CommentForm
