import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'
import { streamOllama } from '@/lib/ai/ollama'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { subject, style, lighting, camera, aspectRatio, extraDetails, model, provider, count = 3 } = await request.json()

  if (!subject?.trim()) {
    return new Response(JSON.stringify({ error: 'Subject is required' }), { status: 400 })
  }

  initDb()
  const userConfig = await getAppSettings()

  const systemPrompt = `You are an expert AI image prompt engineer. You write highly detailed, vivid prompts for AI image generators like DALL-E, Midjourney, and Stable Diffusion. Each prompt should be a single rich paragraph of 50-120 words packed with visual details. No explanations, no headers — just the prompts, numbered.`

  const details = [
    style && `Art style: ${style}`,
    lighting && `Lighting: ${lighting}`,
    camera && `Camera/Perspective: ${camera}`,
    aspectRatio && `Aspect ratio: ${aspectRatio}`,
    extraDetails && `Additional details: ${extraDetails}`,
  ]
    .filter(Boolean)
    .join(', ')

  const userPrompt = `Generate ${count} distinct, highly detailed image prompts for: "${subject}". ${details ? `Include these elements: ${details}.` : ''} Number each prompt (1. 2. 3. etc). Make each one unique in composition, mood, or approach.`

  try {
    if (provider === 'ollama') {
      const baseUrl = userConfig?.ollamaBaseUrl ?? process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of streamOllama(baseUrl, model || 'llama3.2', userPrompt, systemPrompt)) {
              controller.enqueue(new TextEncoder().encode(chunk))
            }
          } catch (e) { controller.error(e) }
          finally { controller.close() }
        },
      })
      return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    }

    const apiKey = userConfig?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'OpenAI API key not configured.' }), { status: 400 })
    }

    const openai = getOpenAIClient(apiKey)
    const streamResponse = await openai.chat.completions.create({
      model: model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 800,
      stream: true,
    })

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResponse) {
            const content = chunk.choices[0]?.delta?.content ?? ''
            if (content) controller.enqueue(new TextEncoder().encode(content))
          }
        } catch (e) { controller.error(e) }
        finally { controller.close() }
      },
    })

    return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Failed' }), { status: 500 })
  }
}
