import { config } from 'dotenv'
config({ path: '.env.local' })

import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { users, brands, brandMembers } from '../lib/db/schema'
import { eq } from 'drizzle-orm'

const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1 })
const db = drizzle(client)

async function main() {
  const [admin] = await db.select().from(users).where(eq(users.role, 'admin')).limit(1)
  if (!admin) {
    console.error('No admin user found')
    process.exit(1)
  }

  const allBrands = await db.select().from(brands)
  console.log(`Assigning admin (${admin.email}) to ${allBrands.length} brands...`)

  for (const brand of allBrands) {
    await db
      .insert(brandMembers)
      .values({ brandId: brand.id, userId: admin.id })
      .onConflictDoNothing()
    console.log(`  ✅ ${brand.name}`)
  }
  console.log('Done.')
  await client.end()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
