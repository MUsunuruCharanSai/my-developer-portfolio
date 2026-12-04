"use client"

import type { Comment } from "@/lib/comment-types"

const CommentCard = ({ comment }: { comment: Comment }) => {
  const initial = comment.name.trim().charAt(0).toUpperCase() || "?"

  return (
    <article className="surface surface-glow flex h-full min-w-0 flex-col p-6 sm:p-7">
      <div className="flex items-start gap-4">
        {comment.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={comment.photo}
            alt={comment.name}
            width={56}
            height={56}
            className="h-14 w-14 rounded-full object-cover border border-[#d4af37]/35"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/35 bg-[#e8c547]/10 font-display text-xl text-[#e8c547]">
            {initial}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-medium text-[#f7f1e4]">{comment.name}</h3>
          <p className="mt-0.5 break-words text-xs uppercase tracking-[0.14em] text-[#c4b48f]">{comment.roleCompany}</p>
        </div>
      </div>

      <p className="mt-5 flex-1 whitespace-pre-line break-words text-sm leading-7 text-[#d9cdb3] [overflow-wrap:anywhere]">
        &ldquo;{comment.description}&rdquo;
      </p>
    </article>
  )
}

export default CommentCard
