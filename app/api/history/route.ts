import { auth } from '@/lib/auth'
import { db, initDb } from '@/lib/db'
import { generatedContent } from '@/lib/db/schema'
import { and, eq, desc } from 'drizzle-orm'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })

  initDb()
  const userId = parseInt(session.user.id)

  const url = new URL(request.url)
  const brandIdParam = url.searchParams.get('brandId')
  const brandId = brandIdParam ? parseInt(brandIdParam) : null

  const where = brandId != null && Number.isFinite(brandId)
    ? and(eq(generatedContent.userId, userId), eq(generatedContent.brandId, brandId))
    : eq(generatedContent.userId, userId)

  const items = await db
    .select()
    .from(generatedContent)
    .where(where)
    .orderBy(desc(generatedContent.createdAt))
    .limit(50)

  return Response.json({ items })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })

  const { type, title, content, promptUsed, model, brandId, tokensUsed } = await request.json()
  if (!type || !title || !content) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 })
  }

  initDb()
  const userId = parseInt(session.user.id)

  await db.insert(generatedContent).values({
    userId,
    type,
    title,
    content,
    promptUsed,
    model,
    brandId: typeof brandId === 'number' && Number.isFinite(brandId) ? brandId : null,
    tokensUsed: typeof tokensUsed === 'number' && tokensUsed > 0 ? tokensUsed : null,
  })
  return Response.json({ ok: true })
}
