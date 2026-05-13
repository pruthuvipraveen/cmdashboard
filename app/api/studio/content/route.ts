import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'
import { streamDeepSeek } from '@/lib/ai/deepseek'
import { streamOllama } from '@/lib/ai/ollama'
import { getLanguage, type LanguageCode } from '@/lib/languages'
import { getBrandVoiceInjection, loadBrand } from '@/lib/brands'

type StreamEvent =
  | { type: 'content'; chunk: string }
  | { type: 'content_done' }
  | { type: 'image'; chunk: string }
  | { type: 'image_done' }
  | { type: 'error'; message: string }

function encodeEvent(evt: StreamEvent, encoder: TextEncoder): Uint8Array {
  return encoder.encode(JSON.stringify(evt) + '\n')
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const {
    language,
    styleTitle,
    stylePrompt,
    styleCategory,
    storyTitle,
    storyContent,
    brandId,
  } = (await request.json()) as {
    language: LanguageCode
    styleTitle?: string
    stylePrompt?: string
    styleCategory?: string
    storyTitle?: string
    storyContent?: string
    brandId?: number
  }

  if (!language || !storyContent?.trim() || !stylePrompt) {
    return new Response(JSON.stringify({ error: 'Language, story content, and a style are required' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()

  const useLocal = !!cfg?.useLocalModel
  const deepseekKey = cfg?.deepseekApiKey ?? process.env.DEEPSEEK_API_KEY ?? ''
  const openaiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''

  if (!deepseekKey) {
    return new Response(JSON.stringify({ error: 'DeepSeek API key not configured. Add it in Settings.' }), { status: 400 })
  }
  if (useLocal) {
    if (!cfg?.ollamaBaseUrl || !cfg?.ollamaModel) {
      return new Response(
        JSON.stringify({ error: 'Local model is enabled but Ollama base URL or model is not set. Configure them in Settings.' }),
        { status: 400 },
      )
    }
  } else if (!openaiKey) {
    return new Response(JSON.stringify({ error: 'OpenAI API key not configured. Add it in Settings.' }), { status: 400 })
  }

  const lang = getLanguage(language)

  const brand = await loadBrand(typeof brandId === 'number' ? brandId : null)
  const brandVoice = getBrandVoiceInjection(brand)

  const rewriteSystem = `You are a professional multilingual writer. Rewrite stories while preserving the core narrative, characters, and emotional beats — but improving prose, pacing, and clarity. ${lang.writingInstructions} Output only the rewritten story (title on the first line, then the body). No meta-commentary.${brandVoice}`

  const rewriteUser = `Rewrite this story in ${lang.label} (${lang.code}). Keep it roughly the same length.

Title: ${storyTitle ?? 'Untitled'}

---

${storyContent.trim()}`

  const imageSystem = `You are an expert image-prompt engineer for Google's Nano Banana Pro (Gemini 2.5 Flash Image). You write one rich, detailed image prompt in English — 80 to 160 words — that describes a single composition: subject, setting, mood, lighting, color palette, composition, and camera framing. Do not include quotes, headings, numbering, or meta-commentary — output only the prompt itself.${brandVoice}`

  const imageUser = `Write ONE image prompt in English that visually represents this story, shaped after the visual style below.

Story title: ${storyTitle ?? 'Untitled'}
Story excerpt: ${storyContent.trim().slice(0, 1400)}

---
Target visual style: ${styleTitle ?? 'unspecified'} (${styleCategory ?? 'General'})
Style template for reference:
${stylePrompt}
---

Adapt the style's aesthetic — mood, palette, lens, rendering technique — to the story. The prompt must stand alone (do not reference "the story"). Output the prompt only.`

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamDeepSeek(deepseekKey, 'deepseek-chat', rewriteUser, rewriteSystem, 2400)) {
          controller.enqueue(encodeEvent({ type: 'content', chunk }, encoder))
        }
        controller.enqueue(encodeEvent({ type: 'content_done' }, encoder))

        if (useLocal) {
          for await (const text of streamOllama(cfg!.ollamaBaseUrl!, cfg!.ollamaModel!, imageUser, imageSystem, 600)) {
            controller.enqueue(encodeEvent({ type: 'image', chunk: text }, encoder))
          }
        } else {
          const openai = getOpenAIClient(openaiKey)
          const imageStream = await openai.chat.completions.create({
            model: cfg?.defaultModel || 'gpt-4o-mini',
            messages: [
              { role: 'system', content: imageSystem },
              { role: 'user', content: imageUser },
            ],
            max_tokens: 600,
            stream: true,
          })
          for await (const chunk of imageStream) {
            const text = chunk.choices[0]?.delta?.content ?? ''
            if (text) controller.enqueue(encodeEvent({ type: 'image', chunk: text }, encoder))
          }
        }
        controller.enqueue(encodeEvent({ type: 'image_done' }, encoder))
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Generation failed'
        controller.enqueue(encodeEvent({ type: 'error', message }, encoder))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    },
  })
}
