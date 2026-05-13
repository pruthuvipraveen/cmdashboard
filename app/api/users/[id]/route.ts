import bcrypt from 'bcryptjs'
import { db, initDb } from '@/lib/db'
import { users, userSettings, generatedContent } from '@/lib/db/schema'
import { eq, ne, and } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth-helpers'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id } = await params
  const targetId = parseInt(id)
  if (Number.isNaN(targetId)) {
    return new Response(JSON.stringify({ error: 'Invalid id' }), { status: 400 })
  }

  const body = await request.json()
  const updates: Partial<{
    name: string
    email: string
    role: string
    password: string
  }> = {}

  if (typeof body.name === 'string' && body.name.trim()) updates.name = body.name.trim()
  if (typeof body.email === 'string' && body.email.trim()) updates.email = body.email.trim().toLowerCase()
  if (body.role === 'admin' || body.role === 'user') updates.role = body.role
  if (typeof body.password === 'string' && body.password.length > 0) {
    if (body.password.length < 8) {
      return new Response(JSON.stringify({ error: 'Password must be at least 8 characters' }), { status: 400 })
    }
    updates.password = await bcrypt.hash(body.password, 12)
  }

  if (Object.keys(updates).length === 0) {
    return new Response(JSON.stringify({ error: 'No changes' }), { status: 400 })
  }

  initDb()

  const [target] = await db.select().from(users).where(eq(users.id, targetId)).limit(1)
  if (!target) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })

  if (updates.email && updates.email !== target.email) {
    const [conflict] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, updates.email), ne(users.id, targetId)))
      .limit(1)
    if (conflict) {
      return new Response(JSON.stringify({ error: 'A user with this email already exists' }), { status: 409 })
    }
  }

  if (target.role === 'admin' && updates.role === 'user') {
    const remainingAdmins = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.role, 'admin'), ne(users.id, targetId)))
      .limit(1)
    if (remainingAdmins.length === 0) {
      return new Response(JSON.stringify({ error: 'Cannot demote the last admin' }), { status: 400 })
    }
  }

  await db.update(users).set(updates).where(eq(users.id, targetId))

  const [updated] = await db
    .select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, targetId))
    .limit(1)

  return Response.json({ user: updated })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { id } = await params
  const targetId = parseInt(id)
  if (Number.isNaN(targetId)) {
    return new Response(JSON.stringify({ error: 'Invalid id' }), { status: 400 })
  }

  if (parseInt(result.session.user.id) === targetId) {
    return new Response(JSON.stringify({ error: 'You cannot delete your own account' }), { status: 400 })
  }

  initDb()

  const [target] = await db.select().from(users).where(eq(users.id, targetId)).limit(1)
  if (!target) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })

  if (target.role === 'admin') {
    const remainingAdmins = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.role, 'admin'), ne(users.id, targetId)))
      .limit(1)
    if (remainingAdmins.length === 0) {
      return new Response(JSON.stringify({ error: 'Cannot delete the last admin' }), { status: 400 })
    }
  }

  await db.delete(generatedContent).where(eq(generatedContent.userId, targetId))
  await db.delete(userSettings).where(eq(userSettings.userId, targetId))
  await db.delete(users).where(eq(users.id, targetId))
  return Response.json({ ok: true })
}
