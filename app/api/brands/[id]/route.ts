import { db, initDb } from '@/lib/db'
import { brands, generatedContent } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth-helpers'

type UpdatableField =
  | 'name'
  | 'description'
  | 'color'
  | 'tone'
  | 'audience'
  | 'brandDos'
  | 'brandDonts'
  | 'defaultLanguage'
  | 'defaultImageStyleId'
  | 'defaultVideoStyleId'

const UPDATABLE: UpdatableField[] = [
  'name',
  'description',
  'color',
  'tone',
  'audience',
  'brandDos',
  'brandDonts',
  'defaultLanguage',
  'defaultImageStyleId',
  'defaultVideoStyleId',
]

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id: idStr } = await params
  const id = parseInt(idStr)
  if (!Number.isFinite(id)) {
    return new Response(JSON.stringify({ error: 'Invalid id' }), { status: 400 })
  }

  const body = (await request.json()) as Record<string, unknown>
  const updates: Record<string, unknown> = {}
  for (const key of UPDATABLE) {
    if (key in body) updates[key] = body[key]
  }
  if (Object.keys(updates).length === 0) {
    return new Response(JSON.stringify({ error: 'No fields to update' }), { status: 400 })
  }

  initDb()
  const [updated] = await db.update(brands).set(updates).where(eq(brands.id, id)).returning()
  if (!updated) {
    return new Response(JSON.stringify({ error: 'Brand not found' }), { status: 404 })
  }
  return Response.json({ brand: updated })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id: idStr } = await params
  const id = parseInt(idStr)
  if (!Number.isFinite(id)) {
    return new Response(JSON.stringify({ error: 'Invalid id' }), { status: 400 })
  }

  initDb()
  await db.update(generatedContent).set({ brandId: null }).where(eq(generatedContent.brandId, id))
  await db.delete(brands).where(eq(brands.id, id))
  return Response.json({ ok: true })
}
