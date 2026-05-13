import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'
import { streamOllama } from '@/lib/ai/ollama'
import { imagePrompt } from '@/lib/ai/prompts/image'

type Row = { brief: string; extra?: string }

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })

  const { rows, styleTitle, stylePrompt, styleCategory } = await request.json() as {
    rows: Row[]
    styleTitle: string
    stylePrompt: string
    styleCategory: string
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    return new Response(JSON.stringify({ error: 'rows array is required' }), { status: 400 })
  }
  if (!stylePrompt) {
    return new Response(JSON.stringify({ error: 'stylePrompt is required' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const useLocal = !!cfg?.useLocalModel
  const apiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''

  if (useLocal) {
    if (!cfg?.ollamaBaseUrl || !cfg?.ollamaModel) {
      return new Response(
        JSON.stringify({ error: 'Local model is enabled but Ollama base URL or model is not set.' }),
        { status: 400 },
      )
    }
  } else if (!apiKey) {
    return new Response(JSON.stringify({ error: 'OpenAI API key not configured. Add it in Settings.' }), { status: 400 })
  }

  const model = cfg?.defaultModel || 'gpt-4o-mini'

  async function generateOne(row: Row): Promise<string> {
    const { systemPrompt, userPrompt } = imagePrompt({
      brief: row.brief,
      extra: row.extra,
      styleTitle,
      stylePrompt,
      styleCategory,
    })

    let result = ''

    if (useLocal) {
      for await (const chunk of streamOllama(cfg!.ollamaBaseUrl!, cfg!.ollamaModel!, userPrompt, systemPrompt, 700)) {
        result += chunk
      }
    } else {
      const openai = getOpenAIClient(apiKey)
      const stream = await openai.chat.completions.create({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 700,
        stream: true,
      })
      for await (const chunk of stream) {
        result += chunk.choices[0]?.delta?.content ?? ''
      }
    }

    return result.trim()
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i]
          const prompt = await generateOne(row)
          const event = JSON.stringify({ type: 'row_done', index: i, brief: row.brief, prompt }) + '\n'
          controller.enqueue(encoder.encode(event))
        }
        const done = JSON.stringify({ type: 'done', total: rows.length }) + '\n'
        controller.enqueue(encoder.encode(done))
      } catch (e) {
        const errMsg = e instanceof Error ? e.message : 'Unknown error'
        controller.enqueue(encoder.encode(JSON.stringify({ type: 'error', message: errMsg }) + '\n'))
        controller.error(e)
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' },
  })
}
