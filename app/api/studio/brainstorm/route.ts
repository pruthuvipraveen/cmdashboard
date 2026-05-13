import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { streamOpenAI } from '@/lib/ai/openai'
import { getLanguage, type LanguageCode } from '@/lib/languages'
import { getBrandVoiceInjection, loadBrand } from '@/lib/brands'
import { getWritingPrompt } from '@/lib/prompt-library'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { topic, genre, language, promptStyle, brandId } = (await request.json()) as {
    /** The brief or topic to brainstorm around */
    topic?: string
    /** Optional genre hint (e.g. Drama, Sci-Fi, Lifestyle) */
    genre?: string
    language?: LanguageCode
    /**
     * Which prompt from the library to use:
     *   'brainstorming-session' (default) | 'story-creator' | 'creative-story-generator'
     *   | 'blog-post-generator' | 'marketing-copy-creator'
     */
    promptStyle?: string
    brandId?: number
  }

  if (!topic?.trim()) {
    return new Response(JSON.stringify({ error: 'Topic is required' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const openaiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''

  if (!openaiKey) {
    return new Response(
      JSON.stringify({ error: 'OpenAI API key not configured. Add it in Settings to use Brainstorm.' }),
      { status: 400 },
    )
  }

  const styleId = promptStyle || 'brainstorming-session'
  const libraryPrompt = getWritingPrompt(styleId)

  const lang = language ? getLanguage(language) : null
  const langLine = lang
    ? `Output your response in ${lang.label} (${lang.code}). ${lang.writingInstructions}`
    : 'Output your response in English.'

  const brand = await loadBrand(typeof brandId === 'number' ? brandId : null)
  const brandVoice = getBrandVoiceInjection(brand)

  const baseSystem = libraryPrompt?.systemPrompt ?? `You are a creative director and ideation specialist who facilitates high-energy brainstorming sessions. Generate a rich, diverse range of ideas — breaking conventional thinking and uncovering unexpected angles.`

  const system = `${baseSystem}

---

${langLine}
- Output only the brainstormed ideas and concepts — no preamble, no meta-commentary about the process.
- Format the output clearly with sections and brief explanations for each idea.${brandVoice}`

  const genreLine = genre ? `Genre / Content type: ${genre}\n` : ''
  const user = `${genreLine}Brief / Topic:\n\n${topic}`

  const source = streamOpenAI(openaiKey, 'gpt-4o', user, system, 2400)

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
