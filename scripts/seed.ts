import { config } from 'dotenv'
config({ path: '.env.local' })

import bcrypt from 'bcryptjs'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq, sql } from 'drizzle-orm'
import postgres from 'postgres'
import { users, contentSamples } from '../lib/db/schema'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL is not set')
}

const client = postgres(connectionString, { prepare: false, max: 1 })
const db = drizzle(client)

async function main() {
  const name = process.env.ADMIN_NAME || 'Admin'
  const email = process.env.ADMIN_EMAIL || 'info@pruthuvipraveen.com'
  const password = process.env.ADMIN_PASSWORD || 'changeme123'

  const existing = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.email, email))
  if (existing.length > 0) {
    if (existing[0].role !== 'admin') {
      await db.update(users).set({ role: 'admin' }).where(eq(users.id, existing[0].id))
      console.log(`Promoted existing user to admin: ${email}`)
    } else {
      console.log(`Admin already exists: ${email}`)
    }
  } else {
    const hashed = bcrypt.hashSync(password, 12)
    await db.insert(users).values({ name, email, password: hashed, role: 'admin' })
    console.log(`\n✅ Created admin user:`)
    console.log(`   Email:    ${email}`)
    console.log(`   Password: ${password}`)
    console.log(`\n⚠️  Change the password after first login!\n`)
  }

  const [{ c }] = await db.select({ c: sql<number>`count(*)::int` }).from(contentSamples)
  if (c === 0) {
    const samples = [
      {
        title: 'The Last Signal',
        type: 'story',
        genre: 'Sci-Fi',
        tags: 'space,mystery,isolation',
        content: `The console blinked once, twice, then held steady — a heartbeat in the dark. Commander Yara Chen had been alone on Outpost Kepler for two hundred and forty-three days when the signal arrived.

It wasn't like the background noise she'd catalogued obsessively across months of solitude. This was ordered. Intentional. A pattern of primes woven through the static like a thread of gold through black cloth.

She pulled up the spectral analysis with trembling fingers. The source was deep — deeper than any human probe had ever reached. Forty light-years at minimum, possibly more.

"You're not supposed to be there," she whispered to the void.

The console blinked again. And this time, she understood: it was answering.`,
      },
      {
        title: 'Market Day',
        type: 'story',
        genre: 'Drama',
        tags: 'family,rural,slice-of-life',
        content: `The road to Millhaven took forty minutes in good weather, longer when the creek flooded. Elena had made the drive every Saturday since she was eight years old, first in the back of her father's truck with the smell of diesel and strawberries, now in her own car with her own daughter asleep in the car seat behind her.

The market hadn't changed much. Same green canopies. Same argument between Old Gerald and the honey vendor about where the line for the parking lot ended. But the faces were younger now — city people with their canvas bags and their podcasts, discovering what Elena had always known: that tomatoes tasted different when you shook hands with the person who grew them.

Her daughter woke as they pulled in. "Are we here, Mama?"

"We're here," Elena said. "We're always here."`,
      },
      {
        title: 'The Algorithm',
        type: 'story',
        genre: 'Thriller',
        tags: 'tech,corporate,tension',
        content: `The vulnerability had been there for three years. Three years of quarterly audits, of penetration tests, of confident executives presenting to the board about security posture. And Marcus had found it in eleven minutes with a laptop bought secondhand on eBay.

He stared at the terminal. Root access. Every financial transaction the bank had processed since 2021, sitting there like a filing cabinet with the lock on the outside.

The smart play was obvious: close the terminal, submit the bug report through proper channels, collect whatever bounty they were offering this quarter. Maybe get a LinkedIn recommendation out of it.

Marcus's finger hovered over the keyboard.

The cursor blinked.`,
      },
    ]

    await db.insert(contentSamples).values(samples)
    console.log(`✅ Added ${samples.length} sample stories`)
  }

  await client.end()
  console.log('Done.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
