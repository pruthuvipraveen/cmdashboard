import OpenAI from 'openai'

export function getOpenAIClient(apiKey: string) {
  return new OpenAI({ apiKey })
}

export async function* streamOpenAI(
  apiKey: string,
  model: string,
  userPrompt: string,
  systemPrompt?: string,
  maxTokens?: number,
  temperature?: number,
): AsyncGenerator<string> {
  const client = getOpenAIClient(apiKey)
  const messages: { role: 'system' | 'user'; content: string }[] = []
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt })
  messages.push({ role: 'user', content: userPrompt })

  const stream = await client.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
    stream: true,
  })

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content ?? ''
    if (text) yield text
  }
}

export const OPENAI_MODELS = [
  { id: 'gpt-4o', label: 'GPT-4o' },
  { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
  { id: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
]

export const IMAGE_MODELS = [
  { id: 'dall-e-3', label: 'DALL-E 3' },
  { id: 'dall-e-2', label: 'DALL-E 2' },
]
