"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import SectionHeader from "./SectionHeader"
import CommentCard from "./CommentCard"
import type { Comment } from "@/lib/comment-types"

const KindWords = () => {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/comments", { cache: "no-store" })
        const data = await res.json()
        const serverComments = Array.isArray(data.comments) ? (data.comments as Comment[]) : []
        setComments(serverComments)
      } catch {
        setComments([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (!loading && comments.length === 0) return null

  return (
    <section id="kind-words" className="section-shell">
      <div className="page-wrap">
        <SectionHeader eyebrow="Kind Words" title="Comments" />

        {loading ? (
          <p className="text-sm text-[#c4b48f]">Loading comments...</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {comments.map((comment, index) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="h-full min-w-0"
              >
                <CommentCard comment={comment} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default KindWords
