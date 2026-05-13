import OpenAI from 'openai'

const DEEPSEEK_BASE_URL = 'https://api.deepseek.com'

export const DEEPSEEK_MODELS = [
  { id: 'deepseek-chat', label: 'DeepSeek Chat (V3)' },
  { id: 'deepseek-reasoner', label: 'DeepSeek Reasoner (R1)' },
]

export function getDeepSeekClient(apiKey: string) {
  return new OpenAI({ apiKey, baseURL: DEEPSEEK_BASE_URL })
}

export async function testDeepSeekKey(apiKey: string): Promise<boolean> {
  try {
    const client = getDeepSeekClient(apiKey)
    await client.models.list()
    return true
  } catch {
    return false
  }
}

export async function* streamDeepSeek(
  apiKey: string,
  model: string,
  userPrompt: string,
  systemPrompt?: string,
  maxTokens = 2000
): AsyncGenerator<string> {
  const client = getDeepSeekClient(apiKey)
  const messages: { role: 'system' | 'user'; content: string }[] = []
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt })
  messages.push({ role: 'user', content: userPrompt })

  const stream = await client.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    stream: true,
  })

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content ?? ''
    if (content) yield content
  }
}
