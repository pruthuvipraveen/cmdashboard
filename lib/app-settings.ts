import { db } from './db'
import { users, userSettings } from './db/schema'
import { eq } from 'drizzle-orm'

export type AppSettings = typeof userSettings.$inferSelect

export async function getAppSettings(): Promise<AppSettings | null> {
  const [admin] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, 'admin'))
    .limit(1)

  if (!admin) return null

  const [cfg] = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, admin.id))
    .limit(1)

  return cfg ?? null
}

export async function getAdminUserId(): Promise<number | null> {
  const [admin] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, 'admin'))
    .limit(1)
  return admin?.id ?? null
}

type ApiKeyField = 'openaiApiKey' | 'deepseekApiKey' | 'anthropicApiKey' | 'geminiApiKey'

export async function resolveSavedKey(
  userId: number,
  field: ApiKeyField,
  incoming: string | undefined,
): Promise<string> {
  if (incoming && !incoming.startsWith('***')) return incoming
  const [cfg] = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1)
  return cfg?.[field] ?? ''
}
