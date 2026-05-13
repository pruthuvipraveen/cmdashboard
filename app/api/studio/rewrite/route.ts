import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { streamDeepSeek } from '@/lib/ai/deepseek'
import { streamOpenAI } from '@/lib/ai/openai'
import { streamOllama } from '@/lib/ai/ollama'
import { getLanguage, type LanguageCode } from '@/lib/languages'
import { getBrandVoiceInjection, loadBrand } from '@/lib/brands'
import { getWritingPrompt } from '@/lib/prompt-library'

type Intensity = 'light' | 'moderate' | 'aggressive'

const INTENSITY_GUIDANCE: Record<Intensity, string> = {
  light:
    'Apply a light paraphrase: keep the structure intact, but vary word choice and sentence rhythm so the prose reads in a fresh voice. Aim for roughly 40–60% surface-level change while preserving every fact.',
  moderate:
    'Apply a moderate rewrite: reorder paragraphs and sentences where it improves flow, swap idioms and metaphors for fresh ones, and recast sentence structures (active↔passive, long↔short). Aim for roughly 70–85% surface-level change while preserving every fact and the overall arc.',
  aggressive:
    'Apply an aggressive rewrite: substantially restructure the piece. Combine, split, and resequence sections; replace examples and analogies with new equivalents; recast the narrative voice and pacing. The result must read as an original composition expressing the same ideas. Aim for near-total surface change while preserving every fact, claim, and key insight.',
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { content, language, intensity, preserveFacts, brandId, writingStyle } = (await request.json()) as {
    content?: string
    language?: LanguageCode
    intensity?: Intensity
    preserveFacts?: boolean
    brandId?: number
    /** Optional: ID of a writing prompt from the library (e.g. 'creative-story-generator') */
    writingStyle?: string
  }

  if (!content?.trim()) {
    return new Response(JSON.stringify({ error: 'Content is required' }), { status: 400 })
  }

  const level: Intensity = intensity && INTENSITY_GUIDANCE[intensity] ? intensity : 'moderate'

  initDb()
  const cfg = await getAppSettings()
  const useLocal = !!cfg?.useLocalModel

  // If a writing style is selected, route to GPT-4o; otherwise use DeepSeek / Ollama
  const libraryPrompt = writingStyle ? getWritingPrompt(writingStyle) : null
  const useGPT4o = !!libraryPrompt

  if (useLocal && !useGPT4o) {
    if (!cfg?.ollamaBaseUrl || !cfg?.ollamaModel) {
      return new Response(
        JSON.stringify({
          error: 'Local model is enabled but Ollama base URL or model is not set. Configure them in Settings.',
        }),
        { status: 400 },
      )
    }
  } else if (useGPT4o) {
    const openaiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''
    if (!openaiKey) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured. Add it in Settings to use Writing Styles.' }),
        { status: 400 },
      )
    }
  } else {
    const apiKey = cfg?.deepseekApiKey ?? process.env.DEEPSEEK_API_KEY ?? ''
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'DeepSeek API key not configured. Add it in Settings.' }),
        { status: 400 },
      )
    }
  }

  const lang = language ? getLanguage(language) : null
  const langLine = lang
    ? `Output the rewritten content in ${lang.label} (${lang.code}). ${lang.writingInstructions}`
    : 'Output the rewritten content in the same language as the input.'

  const factsLine = preserveFacts === false
    ? 'You may generalize or omit minor specifics if it improves the prose, but never invent new facts.'
    : 'Preserve every fact, name, number, date, and claim from the source. Do not invent or alter facts.'

  const brand = await loadBrand(typeof brandId === 'number' ? brandId : null)
  const brandVoice = getBrandVoiceInjection(brand)

  let system: string

  if (libraryPrompt) {
    // Layer the library prompt's expertise onto the rewrite task
    system = `${libraryPrompt.systemPrompt}

---

REWRITE TASK
You are now applying the above craft principles to rewrite source content in a genuinely fresh voice. Rules:
- Do not copy phrases of more than ~5 consecutive words from the source unless they are common, unprotectable expressions (technical terms, common idioms, factual designations).
- Preserve direct quotes that are explicitly attributed to a named speaker — leave them in quotation marks, untouched, with their attribution.
- ${factsLine}
- ${INTENSITY_GUIDANCE[level]}
- Match the source's approximate length and register (formal/casual, technical/popular).
- ${langLine}
- Output only the rewritten content — no preamble, no commentary, no labels, no notes about what you changed.${brandVoice}`
  } else {
    system = `You are an expert editor producing original-voice rewrites of provided source text. Your goal is to express the same ideas in genuinely fresh prose: new sentence structures, new word choices, new metaphors, new pacing — so the result reads as the writer's own composition rather than a near-copy.

Rules:
- Do not copy phrases of more than ~5 consecutive words from the source unless they are common, unprotectable expressions (technical terms, common idioms, factual designations).
- Preserve direct quotes that are explicitly attributed to a named speaker — leave them in quotation marks, untouched, with their attribution. Do not paraphrase quoted speech.
- ${factsLine}
- ${INTENSITY_GUIDANCE[level]}
- Match the source's approximate length and register (formal/casual, technical/popular).
- ${langLine}
- Output only the rewritten content — no preamble, no commentary, no labels, no notes about what you changed.${brandVoice}`
  }

  const user = `Source content to rewrite:\n\n${content}`

  let source: AsyncGenerator<string>

  if (useGPT4o) {
    const openaiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''
    source = streamOpenAI(openaiKey, 'gpt-4o', user, system, 3200)
  } else if (useLocal) {
    source = streamOllama(cfg!.ollamaBaseUrl!, cfg!.ollamaModel!, user, system, 3200)
  } else {
    const deepseekKey = cfg?.deepseekApiKey ?? process.env.DEEPSEEK_API_KEY ?? ''
    source = streamDeepSeek(deepseekKey, 'deepseek-chat', user, system, 3200)
  }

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
