import { requireAdmin } from '@/lib/auth-helpers'
import { resolveSavedKey } from '@/lib/app-settings'
import { testAnthropicKey } from '@/lib/ai/anthropic'

export async function POST(request: Request) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { apiKey } = await request.json()
  const userId = parseInt(result.session.user.id)
  const key = await resolveSavedKey(userId, 'anthropicApiKey', apiKey)
  if (!key) return new Response(JSON.stringify({ error: 'No key' }), { status: 400 })

  const ok = await testAnthropicKey(key)
  if (!ok) return new Response(JSON.stringify({ error: 'Invalid key' }), { status: 401 })
  return Response.json({ ok: true })
}
