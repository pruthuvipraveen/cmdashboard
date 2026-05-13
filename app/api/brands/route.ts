import { db, initDb } from '@/lib/db'
import { brands, brandMembers } from '@/lib/db/schema'
import { and, asc, eq } from 'drizzle-orm'
import { slugify } from '@/lib/brands'
import { requireAdmin, requireUser } from '@/lib/auth-helpers'

export async function GET() {
  const result = await requireUser()
  if (!result.ok) return result.response

  initDb()
  const userId = parseInt(result.session.user.id as string)
  const isAdmin = result.session.user.role === 'admin'

  let items

  if (isAdmin) {
    items = await db.select().from(brands).orderBy(asc(brands.name))
  } else {
    items = await db
      .select({
        id: brands.id,
        name: brands.name,
        slug: brands.slug,
        description: brands.description,
        color: brands.color,
        tone: brands.tone,
        audience: brands.audience,
        brandDos: brands.brandDos,
        brandDonts: brands.brandDonts,
        defaultLanguage: brands.defaultLanguage,
        defaultImageStyleId: brands.defaultImageStyleId,
        defaultVideoStyleId: brands.defaultVideoStyleId,
        createdBy: brands.createdBy,
        createdAt: brands.createdAt,
      })
      .from(brands)
      .innerJoin(
        brandMembers,
        and(eq(brandMembers.brandId, brands.id), eq(brandMembers.userId, userId)),
      )
      .orderBy(asc(brands.name))
  }

  return Response.json({ brands: items })
}

export async function POST(request: Request) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const body = await request.json()
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) {
    return new Response(JSON.stringify({ error: 'Name is required' }), { status: 400 })
  }

  initDb()
  const baseSlug = slugify(name) || 'brand'
  let slug = baseSlug
  let suffix = 1
  while (true) {
    const [existing] = await db.select({ id: brands.id }).from(brands).where(eq(brands.slug, slug)).limit(1)
    if (!existing) break
    suffix += 1
    slug = `${baseSlug}-${suffix}`
  }

  const userId = parseInt(result.session.user.id as string)

  const [created] = await db
    .insert(brands)
    .values({
      name,
      slug,
      description: body.description ?? null,
      color: typeof body.color === 'string' && body.color.trim() ? body.color.trim() : '#ef4c4a',
      tone: body.tone ?? null,
      audience: body.audience ?? null,
      brandDos: body.brandDos ?? null,
      brandDonts: body.brandDonts ?? null,
      defaultLanguage: body.defaultLanguage ?? 'en',
      defaultImageStyleId: body.defaultImageStyleId ?? null,
      defaultVideoStyleId: body.defaultVideoStyleId ?? null,
      createdBy: userId,
    })
    .returning()

  return Response.json({ brand: created })
}
