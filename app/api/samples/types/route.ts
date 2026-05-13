import { auth } from '@/lib/auth'
import { db, initDb } from '@/lib/db'
import { contentSamples } from '@/lib/db/schema'
import { sql } from 'drizzle-orm'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })

  initDb()

  const rows = await db
    .select({ type: contentSamples.type })
    .from(contentSamples)
    .groupBy(contentSamples.type)
    .orderBy(sql`count(*) desc`)

  return Response.json({ types: rows.map((r) => r.type) })
}
