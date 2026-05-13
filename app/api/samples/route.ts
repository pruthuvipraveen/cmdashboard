import { auth } from '@/lib/auth'
import { db, initDb } from '@/lib/db'
import { contentSamples } from '@/lib/db/schema'
import { like, or, eq, and, asc, desc, sql, type SQL } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth-helpers'

const PAGE_SIZE = 30

const SORT_OPTIONS = {
  newest: [desc(contentSamples.createdAt), desc(contentSamples.id)],
  oldest: [asc(contentSamples.createdAt), asc(contentSamples.id)],
  'title-asc': [asc(contentSamples.title), desc(contentSamples.id)],
  'title-desc': [desc(contentSamples.title), desc(contentSamples.id)],
  type: [asc(contentSamples.type), desc(contentSamples.createdAt), desc(contentSamples.id)],
} satisfies Record<string, SQL[]>

export type SampleSort = keyof typeof SORT_OPTIONS

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') ?? ''
    const type = searchParams.get('type') ?? ''
    const brandIdParam = searchParams.get('brandId')
    const brandId = brandIdParam ? parseInt(brandIdParam) : null
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const sortParam = searchParams.get('sort') ?? 'newest'
    const sort = (sortParam in SORT_OPTIONS ? sortParam : 'newest') as SampleSort

    initDb()

    const searchWhere = search
      ? or(like(contentSamples.title, `%${search}%`), like(contentSamples.content, `%${search}%`))
      : undefined
    const typeWhere = type ? eq(contentSamples.type, type) : undefined
    const brandWhere = brandId != null && Number.isFinite(brandId)
      ? eq(contentSamples.brandId, brandId)
      : undefined
    const where = and(searchWhere, typeWhere, brandWhere)

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(contentSamples)
      .where(where)

    const rows = await db
      .select({
        id: contentSamples.id,
        title: contentSamples.title,
        content: contentSamples.content,
        type: contentSamples.type,
        genre: contentSamples.genre,
        tags: contentSamples.tags,
        source: contentSamples.source,
        imagePath: contentSamples.imagePath,
        createdAt: contentSamples.createdAt,
      })
      .from(contentSamples)
      .where(where)
      .orderBy(...SORT_OPTIONS[sort])
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE)

    return Response.json({
      samples: rows,
      total,
      page,
      pages: Math.ceil(total / PAGE_SIZE),
    })
  } catch (err) {
    console.error('[GET /api/samples]', err)
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 })
  }
}

export async function POST(request: Request) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { title, content, type, genre, tags, source, brandId } = await request.json()
  if (!title?.trim() || !content?.trim()) {
    return new Response(JSON.stringify({ error: 'Title and content are required' }), { status: 400 })
  }

  initDb()
  await db.insert(contentSamples).values({
    title,
    content,
    type: type || 'story',
    genre,
    tags,
    source,
    brandId: typeof brandId === 'number' && Number.isFinite(brandId) ? brandId : null,
  })
  return Response.json({ ok: true })
}
