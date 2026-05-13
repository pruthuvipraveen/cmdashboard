import { config } from 'dotenv'
config({ path: '.env.local' })

import postgres from 'postgres'

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is not set in .env.local')

const sql = postgres(connectionString, { prepare: false, max: 1 })

async function main() {
  await sql`
    ALTER TABLE content_samples
    ADD COLUMN IF NOT EXISTS brand_id integer REFERENCES brands(id)
  `
  console.log('content_samples.brand_id ready')
  await sql.end()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
