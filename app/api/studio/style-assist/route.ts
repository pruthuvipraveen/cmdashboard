import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'
import { requireUser } from '@/lib/auth-helpers'

export async function POST(request: Request) {
  const result = await requireUser()
  if (!result.ok) return result.response

  const { description, type } = await request.json()
  if (!description?.trim() || !type) {
    return Response.json({ error: 'Description and type are required' }, { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const apiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''
  if (!apiKey) {
    return Response.json({ error: 'OpenAI API key not configured. Add it in Settings.' }, { status: 400 })
  }

  const isVideo = type === 'video'
  const system = isVideo
    ? `You are an expert cinematographer and visual storyteller. Generate a concise but rich "style bible hint" for a video style. This hint is injected verbatim into AI video generation prompts for tools like Kling AI, Seedance, and Google Veo. Cover: camera lens and format, color palette, lighting setup, motion and camera style, shot composition, and pacing. Write 3-5 sentences. Output only the hint text — no headers, quotes, or explanation.`
    : `You are an expert image-prompt engineer for Nano Banana 2 / Nano Banana Pro (Google Gemini 2.5 Flash Image). Generate a style template prompt for image generation. Cover the visual aesthetic: rendering style, color palette, lighting, composition, mood, and technical details (lens type, film grain, texture, etc.). Write 3-6 sentences. Output only the prompt template — no headers, quotes, or explanation.`

  const user = `Based on this style description, generate the ${isVideo ? 'style bible hint' : 'image style prompt template'}:\n\n${description.trim()}`

  const openai = getOpenAIClient(apiKey)
  const model = cfg?.defaultModel || 'gpt-4o'

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const res = await openai.chat.completions.create({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          max_tokens: 600,
          stream: true,
        })
        for await (const chunk of res) {
          const text = chunk.choices[0]?.delta?.content ?? ''
          if (text) controller.enqueue(new TextEncoder().encode(text))
        }
        controller.close()
      } catch (err) {
        controller.error(err)
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  })
}
