export async function getOllamaModels(baseUrl: string): Promise<string[]> {
  try {
    const res = await fetch(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) return []
    const data = await res.json()
    return (data.models ?? []).map((m: { name: string }) => m.name)
  } catch {
    return []
  }
}

export async function* streamOllama(
  baseUrl: string,
  model: string,
  prompt: string,
  systemPrompt?: string,
  maxTokens?: number,
): AsyncGenerator<string> {
  const messages = []
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt })
  messages.push({ role: 'user', content: prompt })

  const body: Record<string, unknown> = { model, messages, stream: true }
  if (maxTokens) body.options = { num_predict: maxTokens }

  const res = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) throw new Error(`Ollama error: ${res.statusText}`)
  if (!res.body) throw new Error('No response body')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const text = decoder.decode(value)
    for (const line of text.split('\n').filter(Boolean)) {
      try {
        const json = JSON.parse(line)
        if (json.message?.content) yield json.message.content
      } catch {
        // skip malformed lines
      }
    }
  }
}
