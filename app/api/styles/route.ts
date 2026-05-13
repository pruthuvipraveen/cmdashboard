import { db, initDb } from '@/lib/db'
import { customStyles } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { requireUser } from '@/lib/auth-helpers'
import libraryData from '@/lib/prompt-library.json'
import { VIDEO_STYLES } from '@/lib/video-styles'

export async function GET() {
  const result = await requireUser()
  if (!result.ok) return result.response

  initDb()
  const userId = parseInt(result.session.user.id)
  const custom = await db
    .select()
    .from(customStyles)
    .where(eq(customStyles.userId, userId))
    .orderBy(customStyles.createdAt)

  return Response.json({
    builtin: {
      image: libraryData.prompts,
      video: VIDEO_STYLES,
    },
    custom,
  })
}

export async function POST(request: Request) {
  const result = await requireUser()
  if (!result.ok) return result.response

  const body = await request.json()
  const { name, type, category, description, prompt, bibleHint, keywords } = body

  if (!name?.trim() || !type || !category?.trim()) {
    return Response.json({ error: 'Name, type, and category are required' }, { status: 400 })
  }
  if (type !== 'image' && type !== 'video') {
    return Response.json({ error: 'Type must be image or video' }, { status: 400 })
  }

  initDb()
  const userId = parseInt(result.session.user.id)
  const [created] = await db
    .insert(customStyles)
    .values({
      userId,
      name: name.trim(),
      type,
      category: category.trim(),
      description: description?.trim() ?? '',
      prompt: type === 'image' ? (prompt?.trim() || null) : null,
      bibleHint: type === 'video' ? (bibleHint?.trim() || null) : null,
      keywords: keywords?.trim() || null,
    })
    .returning()

  return Response.json(created, { status: 201 })
}
