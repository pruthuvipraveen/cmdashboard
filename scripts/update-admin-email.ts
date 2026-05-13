import { config } from 'dotenv'
config({ path: '.env.local' })
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { users } from '../lib/db/schema'
import { eq } from 'drizzle-orm'

const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1 })
const db = drizzle(client)

async function main() {
  const [updated] = await db
    .update(users)
    .set({ email: 'info@pruthuvipraveen.com' })
    .where(eq(users.email, 'admin@dashboard.local'))
    .returning({ id: users.id, email: users.email })

  if (updated) {
    console.log(`✅ Admin email updated to: ${updated.email}`)
  } else {
    console.log('⚠️  No user found with email admin@dashboard.local')
  }

  await client.end()
}
main().catch(err => { console.error(err); process.exit(1) })
