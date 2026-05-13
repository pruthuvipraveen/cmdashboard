import { db, initDb } from '@/lib/db'
import { brandMembers, brands, users } from '@/lib/db/schema'
import { and, asc, eq } from 'drizzle-orm'
import { requireAdmin, requireUser } from '@/lib/auth-helpers'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireUser()
  if (!result.ok) return result.response

  const { id: idStr } = await params
  const brandId = parseInt(idStr)
  if (!Number.isFinite(brandId)) {
    return new Response(JSON.stringify({ error: 'Invalid brand id' }), { status: 400 })
  }

  initDb()

  const [brand] = await db.select({ id: brands.id }).from(brands).where(eq(brands.id, brandId)).limit(1)
  if (!brand) {
    return new Response(JSON.stringify({ error: 'Brand not found' }), { status: 404 })
  }

  const members = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(brandMembers)
    .innerJoin(users, eq(users.id, brandMembers.userId))
    .where(eq(brandMembers.brandId, brandId))
    .orderBy(asc(users.name))

  return Response.json({ members })
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id: idStr } = await params
  const brandId = parseInt(idStr)
  if (!Number.isFinite(brandId)) {
    return new Response(JSON.stringify({ error: 'Invalid brand id' }), { status: 400 })
  }

  const body = (await request.json()) as { userId?: number }
  const userId = typeof body.userId === 'number' ? body.userId : NaN
  if (!Number.isFinite(userId)) {
    return new Response(JSON.stringify({ error: 'userId is required' }), { status: 400 })
  }

  initDb()

  const [brand] = await db.select({ id: brands.id }).from(brands).where(eq(brands.id, brandId)).limit(1)
  if (!brand) {
    return new Response(JSON.stringify({ error: 'Brand not found' }), { status: 404 })
  }

  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) {
    return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 })
  }

  const [existing] = await db
    .select({ id: brandMembers.id })
    .from(brandMembers)
    .where(and(eq(brandMembers.brandId, brandId), eq(brandMembers.userId, userId)))
    .limit(1)
  if (existing) {
    return new Response(JSON.stringify({ error: 'User already assigned to this brand' }), { status: 409 })
  }

  await db.insert(brandMembers).values({ brandId, userId })
  return Response.json({ ok: true })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id: idStr } = await params
  const brandId = parseInt(idStr)
  if (!Number.isFinite(brandId)) {
    return new Response(JSON.stringify({ error: 'Invalid brand id' }), { status: 400 })
  }

  const body = (await request.json()) as { userId?: number }
  const userId = typeof body.userId === 'number' ? body.userId : NaN
  if (!Number.isFinite(userId)) {
    return new Response(JSON.stringify({ error: 'userId is required' }), { status: 400 })
  }

  initDb()

  const all = await db
    .select({ userId: brandMembers.userId })
    .from(brandMembers)
    .where(eq(brandMembers.brandId, brandId))

  if (all.length <= 1) {
    return new Response(JSON.stringify({ error: 'Cannot remove the last member of a brand' }), { status: 400 })
  }

  await db
    .delete(brandMembers)
    .where(and(eq(brandMembers.brandId, brandId), eq(brandMembers.userId, userId)))

  return Response.json({ ok: true })
}
