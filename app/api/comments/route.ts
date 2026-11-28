import { NextResponse } from "next/server"
import { addComment, deleteComment, readComments, updateComment } from "@/lib/comments"

export const dynamic = "force-dynamic"

const MAX_PHOTO_CHARS = 180_000

function validateCommentFields(body: Record<string, unknown>, partial = false) {
  const name = typeof body.name === "string" ? body.name.trim() : ""
  const roleCompany = typeof body.roleCompany === "string" ? body.roleCompany.trim() : ""
  const description = typeof body.description === "string" ? body.description.trim() : ""
  const photo =
    body.photo === null
      ? null
      : typeof body.photo === "string"
        ? body.photo.trim()
        : undefined

  if (!partial || body.name !== undefined) {
    if (!name || name.length > 80) return { error: "Please enter a valid name." }
  }

  if (!partial || body.roleCompany !== undefined) {
    if (!roleCompany || roleCompany.length > 120) return { error: "Please enter role & company." }
  }

  if (!partial || body.description !== undefined) {
    if (!description || description.length < 10 || description.length > 800) {
      return { error: "Please share a description between 10 and 800 characters." }
    }
  }

  if (photo) {
    if (!photo.startsWith("data:image/")) return { error: "Photo must be an image." }
    if (photo.length > MAX_PHOTO_CHARS) return { error: "Photo is too large. Try a smaller image." }
  }

  return { name, roleCompany, description, photo }
}

export async function GET() {
  const comments = await readComments()
  return NextResponse.json({ comments })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = validateCommentFields(body)
    if ("error" in result && result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    const { name, roleCompany, description, photo } = result as {
      name: string
      roleCompany: string
      description: string
      photo?: string | null
    }

    const comment = await addComment({
      name,
      roleCompany,
      description,
      ...(photo ? { photo } : {}),
    })

    return NextResponse.json({ comment }, { status: 201 })
  } catch (error) {
    console.error("Failed to save comment:", error)
    return NextResponse.json({ error: "Could not save your comment. Please try again." }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const id = typeof body.id === "string" ? body.id.trim() : ""
    if (!id) return NextResponse.json({ error: "Missing comment id." }, { status: 400 })

    const result = validateCommentFields(body)
    if ("error" in result && result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    const { name, roleCompany, description, photo } = result as {
      name: string
      roleCompany: string
      description: string
      photo?: string | null
    }

    const comment = await updateComment(id, {
      name,
      roleCompany,
      description,
      photo: photo === null ? "" : photo,
    })

    if (!comment) return NextResponse.json({ error: "Comment not found." }, { status: 404 })
    return NextResponse.json({ comment })
  } catch (error) {
    console.error("Failed to update comment:", error)
    return NextResponse.json({ error: "Could not update comment." }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json()
    const id = typeof body.id === "string" ? body.id.trim() : ""
    if (!id) return NextResponse.json({ error: "Missing comment id." }, { status: 400 })

    const ok = await deleteComment(id)
    if (!ok) return NextResponse.json({ error: "Comment not found." }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete comment:", error)
    return NextResponse.json({ error: "Could not delete comment." }, { status: 500 })
  }
}
