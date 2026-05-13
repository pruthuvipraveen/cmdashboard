import { db, initDb } from '@/lib/db'
import { userSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth-helpers'

function mask(key: string | null | undefined) {
  return key ? '***' + key.slice(-4) : ''
}

export async function GET() {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  initDb()
  const userId = parseInt(result.session.user.id)

  const [config] = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1)

  return Response.json({
    openaiApiKey: mask(config?.openaiApiKey),
    deepseekApiKey: mask(config?.deepseekApiKey),
    anthropicApiKey: mask(config?.anthropicApiKey),
    geminiApiKey: mask(config?.geminiApiKey),
    ollamaBaseUrl: config?.ollamaBaseUrl ?? 'http://localhost:11434',
    ollamaModel: config?.ollamaModel ?? '',
    useLocalModel: config?.useLocalModel ?? false,
    defaultModel: config?.defaultModel ?? 'gpt-4o-mini',
  })
}

export async function PUT(request: Request) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const {
    openaiApiKey,
    deepseekApiKey,
    anthropicApiKey,
    geminiApiKey,
    ollamaBaseUrl,
    ollamaModel,
    useLocalModel,
    defaultModel,
  } = await request.json()

  initDb()
  const userId = parseInt(result.session.user.id)

  const [existing] = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1)

  const resolve = (incoming: string | undefined, current: string | null | undefined) =>
    incoming?.startsWith('***') ? current ?? '' : incoming ?? ''

  const values = {
    openaiApiKey: resolve(openaiApiKey, existing?.openaiApiKey),
    deepseekApiKey: resolve(deepseekApiKey, existing?.deepseekApiKey),
    anthropicApiKey: resolve(anthropicApiKey, existing?.anthropicApiKey),
    geminiApiKey: resolve(geminiApiKey, existing?.geminiApiKey),
    ollamaBaseUrl,
    ollamaModel: ollamaModel ?? null,
    useLocalModel: !!useLocalModel,
    defaultModel,
  }

  if (existing) {
    await db.update(userSettings).set(values).where(eq(userSettings.userId, userId))
  } else {
    await db.insert(userSettings).values({ userId, ...values })
  }

  return Response.json({ ok: true })
}
