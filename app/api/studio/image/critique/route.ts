import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { getOpenAIClient } from '@/lib/ai/openai'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { prompt, brief, styleTitle } = await request.json()
  if (!prompt?.trim()) {
    return new Response(JSON.stringify({ error: 'Prompt is required' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const apiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'OpenAI API key not configured. Add it in Settings.' }), { status: 400 })
  }

  const system = `You are a prompt quality evaluator for Nano Banana Pro (Gemini 2.5 Flash Image). Score the prompt on 5 criteria (0-10 each): Subject clarity, Style fidelity, Lighting specificity, Composition detail, Mood coherence. Return JSON only — no prose, no markdown fences: { "scores": { "subject": number, "style": number, "lighting": number, "composition": number, "mood": number }, "total": number, "weaknesses": string[], "refined_prompt": string }. The refined_prompt must fix every weakness listed, staying in English, 80-180 words.`

  const user = `Evaluate this image prompt${styleTitle ? ` (style: ${styleTitle})` : ''}${brief ? ` for the brief: "${brief}"` : ''}.\n\nPrompt to evaluate:\n${prompt}`

  try {
    const openai = getOpenAIClient(apiKey)
    const res = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      max_tokens: 1000,
      temperature: 0.3,
      response_format: { type: 'json_object' },
    })

    const raw = res.choices[0]?.message?.content ?? '{}'
    const data = JSON.parse(raw)

    const scores = data.scores ?? {}
    const total =
      data.total ??
      Object.values(scores).reduce((a: number, v) => a + (Number(v) || 0), 0)

    return new Response(
      JSON.stringify({
        scores: {
          subject: Number(scores.subject ?? 0),
          style: Number(scores.style ?? 0),
          lighting: Number(scores.lighting ?? 0),
          composition: Number(scores.composition ?? 0),
          mood: Number(scores.mood ?? 0),
        },
        total: Number(total),
        weaknesses: Array.isArray(data.weaknesses) ? data.weaknesses : [],
        refined_prompt: data.refined_prompt ?? '',
      }),
      { headers: { 'Content-Type': 'application/json' } },
    )
  } catch (e) {
    const msg = e instanceof SyntaxError ? 'Invalid JSON from model' : (e as Error).message
    return new Response(JSON.stringify({ error: msg }), { status: 500 })
  }
}
