import { db, initDb } from '@/lib/db'
import { customStyles } from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'
import { requireUser } from '@/lib/auth-helpers'

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const result = await requireUser()
  if (!result.ok) return result.response

  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) return Response.json({ error: 'Invalid ID' }, { status: 400 })

  initDb()
  const userId = parseInt(result.session.user.id)
  await db
    .delete(customStyles)
    .where(and(eq(customStyles.id, id), eq(customStyles.userId, userId)))

  return new Response(null, { status: 204 })
}
