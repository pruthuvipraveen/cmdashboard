import bcrypt from 'bcryptjs'
import { db, initDb } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq, asc } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth-helpers'

export async function GET() {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  initDb()
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(asc(users.id))

  return Response.json({ users: rows })
}

export async function POST(request: Request) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const body = await request.json()
  const name = String(body.name ?? '').trim()
  const email = String(body.email ?? '').trim().toLowerCase()
  const password = String(body.password ?? '')
  const role = body.role === 'admin' ? 'admin' : 'user'

  if (!name || !email || !password) {
    return new Response(JSON.stringify({ error: 'Name, email, and password are required' }), { status: 400 })
  }
  if (password.length < 8) {
    return new Response(JSON.stringify({ error: 'Password must be at least 8 characters' }), { status: 400 })
  }

  initDb()

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  if (existing) {
    return new Response(JSON.stringify({ error: 'A user with this email already exists' }), { status: 409 })
  }

  const hashed = await bcrypt.hash(password, 12)
  const [created] = await db
    .insert(users)
    .values({ name, email, password: hashed, role })
    .returning({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt })

  return Response.json({ user: created })
}
