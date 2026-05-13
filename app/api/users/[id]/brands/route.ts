import { db, initDb } from '@/lib/db'
import { brandMembers, users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth-helpers'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id: idStr } = await params
  const userId = parseInt(idStr)
  if (!Number.isFinite(userId)) {
    return new Response(JSON.stringify({ error: 'Invalid user id' }), { status: 400 })
  }

  initDb()

  const rows = await db
    .select({ brandId: brandMembers.brandId })
    .from(brandMembers)
    .where(eq(brandMembers.userId, userId))

  return Response.json({ brandIds: rows.map((r) => r.brandId) })
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id: idStr } = await params
  const userId = parseInt(idStr)
  if (!Number.isFinite(userId)) {
    return new Response(JSON.stringify({ error: 'Invalid user id' }), { status: 400 })
  }

  const body = (await request.json()) as { brandIds?: unknown }
  if (!Array.isArray(body.brandIds) || !body.brandIds.every((v) => typeof v === 'number' && Number.isFinite(v))) {
    return new Response(JSON.stringify({ error: 'brandIds must be an array of numbers' }), { status: 400 })
  }
  const brandIds = body.brandIds as number[]

  initDb()

  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) {
    return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 })
  }

  await db.transaction(async (tx) => {
    await tx.delete(brandMembers).where(eq(brandMembers.userId, userId))
    if (brandIds.length) {
      await tx.insert(brandMembers).values(brandIds.map((brandId) => ({ brandId, userId })))
    }
  })

  return Response.json({ ok: true, assigned: brandIds.length })
}
