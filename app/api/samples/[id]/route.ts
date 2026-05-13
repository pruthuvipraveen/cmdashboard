import { auth } from '@/lib/auth'
import { db, initDb } from '@/lib/db'
import { contentSamples } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth-helpers'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })

  const { id } = await params
  initDb()

  const [sample] = await db
    .select()
    .from(contentSamples)
    .where(eq(contentSamples.id, parseInt(id)))
    .limit(1)

  if (!sample) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
  return Response.json(sample)
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id } = await params
  const body = await request.json()
  const { title, content, type, genre, tags, source } = body

  if (!title?.trim() || !content?.trim()) {
    return new Response(JSON.stringify({ error: 'Title and content are required' }), { status: 400 })
  }

  initDb()
  await db
    .update(contentSamples)
    .set({
      title,
      content,
      type: type || 'story',
      genre: genre ?? null,
      tags: tags ?? null,
      source: source ?? null,
    })
    .where(eq(contentSamples.id, parseInt(id)))

  return Response.json({ ok: true })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id } = await params
  initDb()
  await db.delete(contentSamples).where(eq(contentSamples.id, parseInt(id)))
  return Response.json({ ok: true })
}
