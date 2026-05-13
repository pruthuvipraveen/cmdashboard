import { config } from 'dotenv'
config({ path: '.env.local' })
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { brands, contentSamples, generatedContent } from '../lib/db/schema'
import { eq, isNull } from 'drizzle-orm'

const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1 })
const db = drizzle(client)

async function main() {
  const [brand] = await db.select().from(brands).where(eq(brands.slug, 'the-triple-thread')).limit(1)
  if (!brand) {
    console.error('The Triple Thread brand not found — run seed-brands.ts first')
    process.exit(1)
  }

  console.log(`Found brand: ${brand.name} (id: ${brand.id})`)

  await db.update(contentSamples)
    .set({ brandId: brand.id })
    .where(isNull(contentSamples.brandId))
  console.log(`Tagged content samples`)

  await db.update(generatedContent)
    .set({ brandId: brand.id })
    .where(isNull(generatedContent.brandId))
  console.log(`Tagged generated content`)

  console.log('Migration complete.')
  await client.end()
}
main().catch((err) => {
  console.error(err)
  process.exit(1)
})
