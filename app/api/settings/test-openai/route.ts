import { requireAdmin } from '@/lib/auth-helpers'
import { resolveSavedKey } from '@/lib/app-settings'
import OpenAI from 'openai'

export async function POST(request: Request) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { apiKey } = await request.json()
  const userId = parseInt(result.session.user.id)
  const key = await resolveSavedKey(userId, 'openaiApiKey', apiKey)
  if (!key) return new Response(JSON.stringify({ error: 'No key' }), { status: 400 })

  try {
    const openai = new OpenAI({ apiKey: key })
    await openai.models.list()
    return Response.json({ ok: true })
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid key' }), { status: 401 })
  }
}
