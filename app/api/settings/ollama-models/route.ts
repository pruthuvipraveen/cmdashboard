import { initDb } from '@/lib/db'
import { requireAdmin } from '@/lib/auth-helpers'
import { getAppSettings } from '@/lib/app-settings'
import { getOllamaModels } from '@/lib/ai/ollama'

export async function GET() {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  initDb()
  const config = await getAppSettings()
  const baseUrl = config?.ollamaBaseUrl ?? process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
  const models = await getOllamaModels(baseUrl)
  return Response.json({ models })
}

export async function POST(request: Request) {
  const result = await requireAdmin()
  if (!result.ok) return result.response

  const { baseUrl } = await request.json()
  const models = await getOllamaModels(baseUrl ?? 'http://localhost:11434')
  return Response.json({ models })
}
