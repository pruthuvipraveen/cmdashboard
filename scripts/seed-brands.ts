import { config } from 'dotenv'
config({ path: '.env.local' })

import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { users, brands } from '../lib/db/schema'
import { eq } from 'drizzle-orm'

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is not set in .env.local')

const client = postgres(connectionString, { prepare: false, max: 1 })
const db = drizzle(client)

const BRAND_DATA = [
  {
    name: 'You and Lifestyle',
    slug: 'you-and-lifestyle',
    description:
      'A welcoming lifestyle brand celebrating everyday living — wellness, beauty, food, home, travel and relationships. Content feels like advice from a knowledgeable friend: real, warm, and immediately useful.',
    color: '#e879a0',
    tone:
      'Warm, relatable and aspirational. Speaks directly to the reader using "you" language. Inspires without overwhelming. Celebrates small wins alongside big transformations.',
    audience:
      'Women and men aged 20–40 interested in self-improvement, wellness, beauty, home styling, food culture, travel and meaningful relationships.',
    brandDos:
      'Share practical, actionable tips. Use inclusive, body-positive language. Make every post feel personal and accessible. Lead with real-life scenarios. Celebrate small everyday wins.',
    brandDonts:
      'Never body-shame or use toxic positivity. Never make unverified health claims. Avoid pushing products aggressively. Never be preachy or condescending to the reader.',
    defaultLanguage: 'en',
  },
  {
    name: 'Evolvarium',
    slug: 'evolvarium',
    description:
      'A storytelling brand built on the power of real human journeys. Evolvarium finds the people who have transformed against the odds and shares their stories with the world — not to entertain, but to evolve the reader. Every story is a mirror that shows someone what is possible.',
    color: '#22c55e',
    tone:
      'Deeply human, authentic and thought-provoking. Like a wise mentor sharing stories that shift perspectives. Every word carries weight. Narrative-first, lesson-second. Never rush the story.',
    audience:
      'People aged 18–45 navigating life transitions, seeking inspiration from real stories, wanting to understand what genuine growth looks and feels like in the real world.',
    brandDos:
      'Lead with the story, not the lesson. Honor the subject\'s journey with care and dignity. Extract one clear transformative takeaway per piece. Use vivid narrative detail. Always credit story contributors. Source real stories from real people.',
    brandDonts:
      'Never sensationalise tragedy for engagement. Never fabricate or embellish stories. Never project emotions onto subjects. Never moralize excessively — let the story speak. Never share identifying details without explicit consent.',
    defaultLanguage: 'en',
  },
  {
    name: 'Growthopia',
    slug: 'growthopia',
    description:
      'The no-fluff life skills brand. Growthopia equips people with the practical frameworks, mindset shifts and daily habits they need to build meaningful, self-directed lives. Growth is not a destination — it is a practice, and Growthopia shows you exactly how to practice it.',
    color: '#f59e0b',
    tone:
      'Energetic, direct and empowering. No empty platitudes — only substance backed by real application. Like a life coach who has been in the trenches. Speaks with conviction and warmth in equal measure.',
    audience:
      'Ambitious individuals aged 18–35 who want to develop real-world skills, build strong habits, break limiting patterns and create lives they are genuinely proud of.',
    brandDos:
      'Lead every piece with a concrete skill or framework. Include real-world application examples. Validate struggles before offering solutions. Use powerful action verbs. Make every post immediately actionable. Speak directly — "you can do this."',
    brandDonts:
      'Never shame people for where they currently are. Never promote toxic hustle culture or burnout as a badge of honour. Never offer empty motivation without substance. Never position growth as a final destination. Never oversimplify complex human challenges.',
    defaultLanguage: 'en',
  },
  {
    name: 'Animal Tings',
    slug: 'animal-tings',
    description:
      'A joyful animal brand that uses the power of cuteness, connection and storytelling to spread kindness toward animals. Every post is either a smile, a rescue story or a gentle nudge to treat animals with the dignity they deserve. Education through love, never through lectures.',
    color: '#60a5fa',
    tone:
      'Warm-hearted, joyful and passionately kind. Alternates between pure delight on cute content and gentle urgent compassion on awareness content. Never preachy — always inviting and accessible.',
    audience:
      'Animal lovers aged 13–50, pet owners, animal welfare advocates and anyone who loves wholesome animal content and wants to be part of a kinder, more compassionate world.',
    brandDos:
      'Always lead with love and warmth. Celebrate animals\' unique personalities. Share uplifting rescue and recovery stories. Educate through storytelling, not statistics. Encourage small everyday acts of kindness toward animals. Use relatable comparisons between animal and human emotions.',
    brandDonts:
      'Never show graphic animal suffering or abuse imagery. Never shame pet owners for imperfect care. Never use fear-based or guilt-heavy messaging. Never lecture aggressively. Never be divisive about veganism or animal rights — keep the community wide and welcoming.',
    defaultLanguage: 'en',
  },
  {
    name: 'Yakazura',
    slug: 'yakazura',
    description:
      'A creative e-commerce brand that lets customers choose any area on a map and transform it into a beautifully designed custom poster or mouse mat. Yakazura turns geography into art — your street, your city, your world, printed to order and delivered to your door.',
    color: '#8b5cf6',
    tone:
      'Creative, design-forward and deeply personal. Like a boutique art studio with genuine personality. Champions individuality and self-expression. Makes every customer feel like the artist behind their own piece.',
    audience:
      'Creative individuals aged 18–40, thoughtful gift-givers, interior design enthusiasts, gamers seeking premium custom desk setups, and anyone who wants to celebrate a place that holds personal meaning.',
    brandDos:
      'Showcase the customisation journey and creative process. Highlight uniqueness — no two pieces are ever the same. Celebrate gifting potential and emotional meaning. Lead with quality, craft and story before price. Show products in authentic real lifestyle settings.',
    brandDonts:
      'Never use generic stock imagery that feels mass-produced. Never lead with price before establishing quality and value. Never rush or trivialise the creative process. Never copy other brands\' visual aesthetics in content.',
    defaultLanguage: 'en',
  },
  {
    name: 'The Triple Thread',
    slug: 'the-triple-thread',
    description:
      'A human-first storytelling brand that collects and shares real stories from real people — stories of kindness, resilience, connection and community. Every story is a thread, and together they weave something larger than any single person. The Triple Thread is building toward a dedicated app where these stories will live permanently.',
    color: '#14b8a6',
    tone:
      'Intimate, society-conscious and deeply empathetic. Like a thoughtful documentary filmmaker who knows that ordinary people do extraordinary things. Carries genuine weight and care. Connects individual stories to universal human truths.',
    audience:
      'Empathetic individuals aged 18–45 who value human connection, authentic storytelling, community, mental wellness and the belief that kindness and shared humanity can change the world.',
    brandDos:
      'Honor every story with the full weight it deserves. Connect individual stories to universal themes of loneliness, kindness and resilience. Tease the future app as the permanent home for these stories. Always close with an invitation for the audience to share their own story.',
    brandDonts:
      'Never exploit someone\'s vulnerability for engagement metrics. Never over-editorialize — the person\'s story is always the hero. Never use clickbait framing around real human pain. Never turn social commentary into political debate. Never promise anonymity then reveal identifying details.',
    defaultLanguage: 'en',
  },
  {
    name: 'Living with God',
    slug: 'living-with-god',
    description:
      'A faith-based content brand rooted in Jesus\' teachings, Biblical wisdom and true stories of lives transformed by God. Living with God creates content that comforts, challenges and inspires — and naturally introduces the audience to the "Living with God" book as a companion resource for the journey of faith.',
    color: '#fbbf24',
    tone:
      'Faithful, warm, hopeful and grounded in scripture. Like a pastor who speaks plainly with genuine love. Inviting, never commanding. Celebratory of God\'s grace and provision. Never fear-driven or guilt-laden.',
    audience:
      'Christians and spiritual seekers aged 18–65, people seeking faith-based comfort during difficulty, those curious about Jesus\' teachings, and existing readers of the "Living with God" book.',
    brandDos:
      'Always anchor content in a specific Bible verse or teaching. Share real stories of transformation through faith. Use inclusive, welcoming language that draws people in. Naturally and graciously introduce the "Living with God" book as a companion resource — never as a hard sell. End every piece with a reflection question or prayer prompt.',
    brandDonts:
      'Never use guilt, shame or fear as motivators. Never be politically divisive. Never hard-sell the book aggressively. Never judge non-Christians or those of different denominations. Never claim that faith replaces professional medical or psychological help.',
    defaultLanguage: 'en',
  },
]

async function main() {
  console.log('🔍 Finding admin user...')

  const adminUsers = await db
    .select()
    .from(users)
    .where(eq(users.role, 'admin'))
    .limit(1)

  if (!adminUsers.length) {
    console.error('❌ No admin user found. Run npm run seed first to create the admin user.')
    process.exit(1)
  }

  const adminId = adminUsers[0].id
  console.log(`✅ Admin user found: ${adminUsers[0].email} (id: ${adminId})`)
  console.log(`\n🌱 Seeding ${BRAND_DATA.length} brands...\n`)

  let created = 0
  let skipped = 0

  for (const brand of BRAND_DATA) {
    try {
      const existing = await db
        .select()
        .from(brands)
        .where(eq(brands.slug, brand.slug))
        .limit(1)

      if (existing.length > 0) {
        console.log(`⏭  Skipped (already exists): ${brand.name}`)
        skipped++
        continue
      }

      await db.insert(brands).values({
        ...brand,
        createdBy: adminId,
      })

      console.log(`✅ Created: ${brand.name}`)
      created++
    } catch (err) {
      console.error(`❌ Failed: ${brand.name}`, err)
    }
  }

  console.log(`\n📊 Done — ${created} created, ${skipped} skipped.`)
  await client.end()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
