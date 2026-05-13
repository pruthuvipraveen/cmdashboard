import { db, initDb } from '@/lib/db'
import { contentSamples } from '@/lib/db/schema'
import { requireAdmin } from '@/lib/auth-helpers'
import * as XLSX from 'xlsx'

interface SampleItem {
  title?: string
  content?: string
  type?: string
  genre?: string
  tags?: string | string[]
  source?: string
  [key: string]: unknown
}

// Normalise a raw row (from Excel or JSON) into a SampleItem by doing
// case-insensitive header matching so any reasonable column naming works.
function normalise(raw: Record<string, unknown>): SampleItem {
  const lower: Record<string, string> = {}
  for (const k of Object.keys(raw)) lower[k.toLowerCase().trim()] = k

  const pick = (...aliases: string[]): string | undefined => {
    for (const a of aliases) {
      const key = lower[a]
      if (key !== undefined && raw[key] !== null && raw[key] !== undefined) {
        return String(raw[key]).trim() || undefined
      }
    }
  }

  const tagsRaw = pick('tags', 'tag', 'keywords', 'keyword')
  return {
    title: pick('title', 'name', 'heading', 'subject'),
    content: pick('content', 'body', 'text', 'story', 'description', 'article', 'script'),
    type: pick('type', 'content_type', 'category', 'kind'),
    genre: pick('genre', 'genres'),
    tags: tagsRaw,
    source: pick('source', 'origin', 'reference', 'ref', 'url'),
  }
}

export async function POST(request: Request) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const contentType = request.headers.get('content-type') ?? ''
  let items: SampleItem[] = []
  let brandId: number | null = null

  if (contentType.includes('multipart/form-data')) {
    // Excel upload
    const form = await request.formData()
    const file = form.get('file') as File | null
    if (!file) return new Response(JSON.stringify({ error: 'No file provided' }), { status: 400 })

    const brandIdRaw = form.get('brandId')
    if (typeof brandIdRaw === 'string' && brandIdRaw.trim()) {
      const parsed = parseInt(brandIdRaw)
      if (Number.isFinite(parsed)) brandId = parsed
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
    items = rows.map(normalise)
  } else {
    // JSON upload (legacy)
    const body = await request.json()
    if (typeof body?.brandId === 'number' && Number.isFinite(body.brandId)) {
      brandId = body.brandId
    }
    const raw: unknown[] = Array.isArray(body) ? body : body?.items ?? []
    if (!Array.isArray(raw)) {
      return new Response(JSON.stringify({ error: 'Expected array of items' }), { status: 400 })
    }
    items = raw.map((r) => normalise(r as Record<string, unknown>))
  }

  initDb()

  const valid = items.filter((item) => item.title && item.content)
  if (valid.length === 0) {
    return new Response(
      JSON.stringify({ error: 'No valid rows found. Ensure the file has "title" and "content" columns.' }),
      { status: 400 }
    )
  }

  for (const item of valid) {
    const tags = Array.isArray(item.tags) ? item.tags.join(',') : item.tags
    await db.insert(contentSamples).values({
      title: item.title!,
      content: item.content!,
      type: item.type || 'story',
      genre: item.genre || null,
      tags: tags || null,
      source: item.source || null,
      brandId,
    })
  }

  return Response.json({ ok: true, imported: valid.length, total: items.length })
}
