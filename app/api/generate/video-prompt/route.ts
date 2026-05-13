import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'
import { streamOllama } from '@/lib/ai/ollama'

const PLATFORM_TIPS: Record<string, string> = {
  sora: 'Sora by OpenAI. Emphasize motion, camera movement, and temporal continuity.',
  runway: 'Runway ML Gen-3. Include motion brush hints, camera motion descriptors, and style references.',
  pika: 'Pika Labs. Focus on motion intensity, camera angles, and style parameters.',
  kling: 'Kling AI. Emphasize realism, motion physics, and scene transitions.',
  luma: 'Luma Dream Machine. Focus on physical realism and smooth camera movements.',
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { scene, style, mood, cameraMove, duration, platform, extraDetails, model, provider, count = 3 } = await request.json()

  if (!scene?.trim()) {
    return new Response(JSON.stringify({ error: 'Scene description is required' }), { status: 400 })
  }

  initDb()
  const userConfig = await getAppSettings()

  const platformTip = PLATFORM_TIPS[platform] ?? 'AI video generation.'

  const systemPrompt = `You are an expert AI video prompt engineer specializing in ${platformTip} Write cinematic, motion-rich prompts that describe exactly what happens in the video frame by frame. Each prompt should be 60-150 words and include: subject action, camera movement, lighting, color palette, and mood. Format each as:\n\nPrompt 1: [title]\n[prompt text]\n\nPrompt 2: [title]\n[prompt text]`

  const details = [
    style && `Visual style: ${style}`,
    mood && `Mood: ${mood}`,
    cameraMove && `Camera: ${cameraMove}`,
    duration && `Duration: ${duration}`,
    extraDetails,
  ].filter(Boolean).join(', ')

  const userPrompt = `Generate ${count} distinct video prompts for: "${scene}". ${details ? `Settings: ${details}.` : ''} Make each variant unique in camera angle, timing, or emotional approach.`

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
      max_tokens: 1200,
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
