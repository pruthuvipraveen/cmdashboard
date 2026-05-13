import { auth } from '@/lib/auth'
import { db, initDb } from '@/lib/db'
import { contentSamples } from '@/lib/db/schema'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'
import { streamOllama } from '@/lib/ai/ollama'

const LENGTH_TOKENS = {
  short: 400,
  medium: 1000,
  long: 2000,
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { prompt, genre, tone, length, useSamples, model, provider } = await request.json()

  if (!prompt?.trim()) {
    return new Response(JSON.stringify({ error: 'Prompt is required' }), { status: 400 })
  }

  initDb()
  const userConfig = await getAppSettings()

  let sampleContext = ''
  if (useSamples) {
    const samples = await db.select({ title: contentSamples.title, content: contentSamples.content })
      .from(contentSamples)
      .limit(3)
    if (samples.length > 0) {
      sampleContext = `\n\nHere are some sample stories for style reference:\n\n${samples
        .map((s, i) => `--- Sample ${i + 1}: ${s.title} ---\n${s.content.slice(0, 600)}`)
        .join('\n\n')}`
    }
  }

  const systemPrompt = `You are a professional creative writer. Write compelling, vivid stories with strong narrative arcs, rich characters, and immersive settings.${genre ? ` Genre: ${genre}.` : ''}${tone ? ` Tone: ${tone}.` : ''} Do not add any meta-commentary. Output only the story itself, starting with a title on the first line.${sampleContext}`

  const userPrompt = `Write a ${length === 'short' ? '300-word' : length === 'medium' ? '800-word' : '1500-word'} story about: ${prompt}`

  const maxTokens = LENGTH_TOKENS[length as keyof typeof LENGTH_TOKENS] ?? 1000

  try {
    if (provider === 'ollama') {
      const baseUrl = userConfig?.ollamaBaseUrl ?? process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
      const ollamaModel = model || 'llama3.2'

      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of streamOllama(baseUrl, ollamaModel, userPrompt, systemPrompt)) {
              controller.enqueue(new TextEncoder().encode(chunk))
            }
          } catch (e) {
            controller.error(e)
          } finally {
            controller.close()
          }
        },
      })

      return new Response(stream, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' },
      })
    }

    const apiKey = userConfig?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'OpenAI API key not configured. Add it in Settings.' }), { status: 400 })
    }

    const openai = getOpenAIClient(apiKey)
    const streamResponse = await openai.chat.completions.create({
      model: model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: maxTokens,
      stream: true,
    })

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResponse) {
            const content = chunk.choices[0]?.delta?.content ?? ''
            if (content) controller.enqueue(new TextEncoder().encode(content))
          }
        } catch (e) {
          controller.error(e)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' },
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Generation failed'
    return new Response(JSON.stringify({ error: msg }), { status: 500 })
  }
}
