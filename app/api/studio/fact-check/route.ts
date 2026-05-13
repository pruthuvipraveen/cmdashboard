import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { factCheck } from '@/lib/ai/gemini'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { content, context } = (await request.json()) as { content?: string; context?: string }
  if (!content?.trim()) {
    return new Response(JSON.stringify({ error: 'Content is required' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const apiKey = cfg?.geminiApiKey ?? process.env.GEMINI_API_KEY ?? ''
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'Gemini API key not configured. Add it in Settings.' }),
      { status: 400 },
    )
  }

  try {
    const result = await factCheck(apiKey, content, context)
    return Response.json(result)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Fact-check failed'
    return new Response(JSON.stringify({ error: message }), { status: 500 })
  }
}
