import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'
import { streamOllama } from '@/lib/ai/ollama'
import { streamDeepSeek } from '@/lib/ai/deepseek'
import { getLanguage, type LanguageCode } from '@/lib/languages'

type Intensity = 'light' | 'moderate' | 'aggressive'

const INTENSITY_GUIDANCE: Record<Intensity, string> = {
  light:
    'Apply a light paraphrase: keep the structure intact, but vary word choice and sentence rhythm so the prose reads in a fresh voice. Aim for roughly 40–60% surface-level change while preserving every fact.',
  moderate:
    'Apply a moderate rewrite: reorder paragraphs and sentences where it improves flow, swap idioms and metaphors for fresh ones, and recast sentence structures (active↔passive, long↔short). Aim for roughly 70–85% surface-level change while preserving every fact and the overall arc.',
  aggressive:
    'Apply an aggressive rewrite: substantially restructure the piece. Combine, split, and resequence sections; replace examples and analogies with new equivalents; recast the narrative voice and pacing. The result must read as an original composition expressing the same ideas. Aim for near-total surface change while preserving every fact, claim, and key insight.',
}

async function collectStream(source: AsyncIterable<string>): Promise<string> {
  const parts: string[] = []
  for await (const chunk of source) {
    parts.push(chunk)
  }
  return parts.join('')
}

export async function POST(request: Request) {
  const secret = process.env.WEBHOOK_SECRET
  if (!secret) {
    return new Response(JSON.stringify({ error: 'Webhook not configured — set WEBHOOK_SECRET in .env.local' }), { status: 503 })
  }
  if (request.headers.get('Authorization') !== `Bearer ${secret}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const body = (await request.json()) as {
    type: 'image_prompt' | 'rewrite'
    brief?: string
    content?: string
    language?: LanguageCode
    intensity?: Intensity
    styleTitle?: string
    stylePrompt?: string
    styleCategory?: string
  }

  if (body.type !== 'image_prompt' && body.type !== 'rewrite') {
    return new Response(JSON.stringify({ error: 'type must be "image_prompt" or "rewrite"' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const useLocal = !!cfg?.useLocalModel

  if (body.type === 'image_prompt') {
    if (!body.brief?.trim() || !body.stylePrompt) {
      return new Response(JSON.stringify({ error: 'brief and stylePrompt are required for image_prompt' }), { status: 400 })
    }

    const apiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''
    if (useLocal) {
      if (!cfg?.ollamaBaseUrl || !cfg?.ollamaModel) {
        return new Response(JSON.stringify({ error: 'Local model enabled but Ollama base URL or model is not configured' }), { status: 400 })
      }
    } else if (!apiKey) {
      return new Response(JSON.stringify({ error: 'OpenAI API key not configured' }), { status: 400 })
    }

    const system = `You are an expert image-prompt engineer for Google's Nano Banana Pro (Gemini 2.5 Flash Image). You write ONE rich, detailed prompt in English, 80 to 180 words, describing a single composition: subject, setting, mood, lighting, color palette, composition, camera framing. Output only the prompt itself — no quotes, headings, numbering, or meta-commentary.`
    const user = `Write ONE English image prompt for this brief, shaped after the visual style below.

Brief (may be in any language — translate the intent into English): ${body.brief}

---
Target visual style: ${body.styleTitle ?? 'unspecified'} (${body.styleCategory ?? 'General'})
Style template for reference:
${body.stylePrompt}
---

Adapt the style's aesthetic (mood, palette, lens, rendering technique) to the subject in the brief. Output the prompt only.`

    async function* openaiStream() {
      const openai = getOpenAIClient(apiKey)
      const res = await openai.chat.completions.create({
        model: cfg?.defaultModel || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        max_tokens: 700,
        stream: true,
      })
      for await (const chunk of res) {
        const text = chunk.choices[0]?.delta?.content ?? ''
        if (text) yield text
      }
    }

    const source = useLocal
      ? streamOllama(cfg!.ollamaBaseUrl!, cfg!.ollamaModel!, user, system, 700)
      : openaiStream()

    try {
      const result = await collectStream(source)
      return new Response(JSON.stringify({ ok: true, result }), {
        headers: { 'Content-Type': 'application/json' },
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Generation failed'
      return new Response(JSON.stringify({ error: msg }), { status: 500 })
    }
  }

  // type === 'rewrite'
  if (!body.content?.trim()) {
    return new Response(JSON.stringify({ error: 'content is required for rewrite' }), { status: 400 })
  }

  const apiKey = cfg?.deepseekApiKey ?? process.env.DEEPSEEK_API_KEY ?? ''
  if (useLocal) {
    if (!cfg?.ollamaBaseUrl || !cfg?.ollamaModel) {
      return new Response(JSON.stringify({ error: 'Local model enabled but Ollama base URL or model is not configured' }), { status: 400 })
    }
  } else if (!apiKey) {
    return new Response(JSON.stringify({ error: 'DeepSeek API key not configured' }), { status: 400 })
  }

  const level: Intensity = body.intensity && INTENSITY_GUIDANCE[body.intensity] ? body.intensity : 'moderate'
  const lang = body.language ? getLanguage(body.language) : null
  const langLine = lang
    ? `Output the rewritten content in ${lang.label} (${lang.code}). ${lang.writingInstructions}`
    : 'Output the rewritten content in the same language as the input.'

  const system = `You are an expert editor producing original-voice rewrites of provided source text. Your goal is to express the same ideas in genuinely fresh prose: new sentence structures, new word choices, new metaphors, new pacing — so the result reads as the writer's own composition rather than a near-copy.

Rules:
- Do not copy phrases of more than ~5 consecutive words from the source unless they are common, unprotectable expressions (technical terms, common idioms, factual designations).
- Preserve direct quotes that are explicitly attributed to a named speaker — leave them in quotation marks, untouched, with their attribution. Do not paraphrase quoted speech.
- Preserve every fact, name, number, date, and claim from the source. Do not invent or alter facts.
- ${INTENSITY_GUIDANCE[level]}
- Match the source's approximate length and register (formal/casual, technical/popular).
- ${langLine}
- Output only the rewritten content — no preamble, no commentary, no labels, no notes about what you changed.`

  const user = `Source content to rewrite:\n\n${body.content}`

  const source = useLocal
    ? streamOllama(cfg!.ollamaBaseUrl!, cfg!.ollamaModel!, user, system, 3200)
    : streamDeepSeek(apiKey, 'deepseek-chat', user, system, 3200)

  try {
    const result = await collectStream(source)
    return new Response(JSON.stringify({ ok: true, result }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Generation failed'
    return new Response(JSON.stringify({ error: msg }), { status: 500 })
  }
}
