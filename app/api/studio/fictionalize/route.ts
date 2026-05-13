import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { streamDeepSeek } from '@/lib/ai/deepseek'
import { streamOllama } from '@/lib/ai/ollama'
import { getLanguage, type LanguageCode } from '@/lib/languages'
import { getBrandVoiceInjection, loadBrand } from '@/lib/brands'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { content, language, issues, brandId } = (await request.json()) as {
    content?: string
    language?: LanguageCode
    issues?: string[]
    brandId?: number
  }

  if (!content?.trim()) {
    return new Response(JSON.stringify({ error: 'Content is required' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const useLocal = !!cfg?.useLocalModel
  const apiKey = cfg?.deepseekApiKey ?? process.env.DEEPSEEK_API_KEY ?? ''

  if (useLocal) {
    if (!cfg?.ollamaBaseUrl || !cfg?.ollamaModel) {
      return new Response(
        JSON.stringify({ error: 'Local model is enabled but Ollama base URL or model is not set. Configure them in Settings.' }),
        { status: 400 },
      )
    }
  } else if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'DeepSeek API key not configured. Add it in Settings.' }),
      { status: 400 },
    )
  }

  const lang = language ? getLanguage(language) : null
  const langLine = lang
    ? `Output the rewritten content in ${lang.label} (${lang.code}). ${lang.writingInstructions}`
    : 'Output the rewritten content in the same language as the input.'

  const issuesBlock = issues?.length
    ? `Specific factual issues flagged by the fact-checker — these must be removed or replaced:\n- ${issues.join('\n- ')}\n\n`
    : ''

  const brand = await loadBrand(typeof brandId === 'number' ? brandId : null)
  const brandVoice = getBrandVoiceInjection(brand)

  const system = `You convert real-world content that has factual issues into a clearly fictional version. Replace real names of people, places, organizations, brands, and events with invented equivalents. Set the events in a clearly fictional context (alternate world, fictional country/era, original characters) so the result cannot be confused with real-world reporting. Preserve the narrative arc, tone, structure, and approximate length. ${langLine} Output only the rewritten content — no preamble, no commentary, no labels.${brandVoice}`

  const user = `${issuesBlock}Original content:\n\n${content}`

  const source = useLocal
    ? streamOllama(cfg!.ollamaBaseUrl!, cfg!.ollamaModel!, user, system, 2400)
    : streamDeepSeek(apiKey, 'deepseek-chat', user, system, 2400)

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()
      try {
        for await (const chunk of source) {
          controller.enqueue(encoder.encode(chunk))
        }
      } catch (e) {
        controller.error(e)
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
