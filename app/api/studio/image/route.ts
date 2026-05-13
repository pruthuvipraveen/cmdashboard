import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'
import { streamOllama } from '@/lib/ai/ollama'
import { getBrandVoiceInjection, loadBrand } from '@/lib/brands'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })

  const { brief, extra, styleTitle, stylePrompt, styleCategory, brandId } = await request.json()
  if (!brief?.trim() || !stylePrompt) {
    return new Response(JSON.stringify({ error: 'Brief and style are required' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const useLocal = !!cfg?.useLocalModel
  const apiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''

  if (useLocal) {
    if (!cfg?.ollamaBaseUrl || !cfg?.ollamaModel) {
      return new Response(
        JSON.stringify({ error: 'Local model is enabled but Ollama base URL or model is not set. Configure them in Settings.' }),
        { status: 400 },
      )
    }
  } else if (!apiKey) {
    return new Response(JSON.stringify({ error: 'OpenAI API key not configured. Add it in Settings.' }), { status: 400 })
  }

  const brand = await loadBrand(typeof brandId === 'number' ? brandId : null)
  const brandVoice = getBrandVoiceInjection(brand)

  const system = `You are an expert image-prompt engineer for Google's Nano Banana Pro (Gemini 2.5 Flash Image). You write ONE rich, detailed prompt in English, 80 to 180 words, describing a single composition: subject, setting, mood, lighting, color palette, composition, camera framing. Output only the prompt itself — no quotes, headings, numbering, or meta-commentary.${brandVoice}`

  const user = `Write ONE English image prompt for this brief, shaped after the visual style below.

Brief (may be in any language — translate the intent into English): ${brief}
${extra ? `Extra notes: ${extra}` : ''}

---
Target visual style: ${styleTitle ?? 'unspecified'} (${styleCategory ?? 'General'})
Style template for reference:
${stylePrompt}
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

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of source) {
          controller.enqueue(new TextEncoder().encode(chunk))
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
