"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowLeft } from "lucide-react"
import SectionHeader from "../components/SectionHeader"
import CommentCard from "../components/CommentCard"
import CommentForm from "../components/CommentForm"
import type { Comment } from "@/lib/comment-types"

const AddCommentsPage = () => {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)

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

  return (
    <section className="section-shell pt-28">
      <div className="page-wrap">
        <Link
          href="/#kind-words"
          className="mb-8 inline-flex items-center text-sm text-[#c4b48f] transition-colors hover:text-[#e8c547]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to portfolio
        </Link>

        <SectionHeader eyebrow="Community" title="Add a Comment" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface surface-glow h-fit p-7 sm:p-9"
          >
            <h3 className="text-2xl font-medium text-[#f7f1e4]">Share your thoughts</h3>
            <p className="mt-2 mb-7 text-sm leading-7 text-[#c4b48f]">
              Leave a short note about working with Charan. It will show up on the homepage Comments section.
            </p>

            <CommentForm
              onSubmitted={(comment) => {
                setComments((prev) => [comment, ...prev.filter((item) => item.id !== comment.id)])
              }}
            />
          </motion.div>

          <div>
            <h3 className="mb-5 text-xl font-medium text-[#f7f1e4]">Submitted comments</h3>
            {loading ? (
              <p className="text-sm text-[#c4b48f]">Loading comments...</p>
            ) : comments.length === 0 ? (
              <div className="surface p-7 text-sm leading-7 text-[#c4b48f]">
                No comments yet. Submit the first one with the form.
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <CommentCard key={comment.id} comment={comment} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AddCommentsPage
