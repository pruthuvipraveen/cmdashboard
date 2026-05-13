import { getOpenAIClient, streamOpenAI } from './openai'
import { streamAnthropic } from './anthropic'
import { streamDeepSeek } from './deepseek'
import { streamOllama } from './ollama'

export type Provider =
  | { kind: 'openai'; apiKey: string; model: string }
  | { kind: 'anthropic'; apiKey: string; model: string }
  | { kind: 'deepseek'; apiKey: string; model: string }
  | { kind: 'ollama'; baseUrl: string; model: string }

export type RunOpts = {
  systemPrompt?: string
  userPrompt: string
  maxTokens?: number
  temperature?: number
  timeoutMs?: number
  retries?: number
}

const DEFAULT_TIMEOUT_MS = 90_000
const DEFAULT_RETRIES = 2
const MAX_BACKOFF_MS = 8_000

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

function backoffMs(attempt: number) {
  return Math.min(MAX_BACKOFF_MS, 500 * 2 ** attempt) + Math.floor(Math.random() * 250)
}

function isTransient(e: unknown): boolean {
  if (!(e instanceof Error)) return false
  const m = e.message.toLowerCase()
  if (m.includes('timeout') || m.includes('aborted') || m.includes('abort')) return true
  if (/\b(408|425|429|500|502|503|504|520|522|524)\b/.test(m)) return true
  if (m.includes('econnreset') || m.includes('econnrefused') || m.includes('socket hang up')) return true
  if (m.includes('fetch failed') || m.includes('network')) return true
  if (m.includes('rate limit')) return true
  if (m.includes('overloaded')) return true
  return false
}

async function* streamProvider(p: Provider, opts: RunOpts): AsyncGenerator<string> {
  switch (p.kind) {
    case 'openai':
      yield* streamOpenAI(p.apiKey, p.model, opts.userPrompt, opts.systemPrompt, opts.maxTokens, opts.temperature)
      return
    case 'anthropic':
      yield* streamAnthropic(p.apiKey, p.model, opts.userPrompt, opts.systemPrompt, opts.maxTokens)
      return
    case 'deepseek':
      yield* streamDeepSeek(p.apiKey, p.model, opts.userPrompt, opts.systemPrompt, opts.maxTokens)
      return
    case 'ollama':
      yield* streamOllama(p.baseUrl, p.model, opts.userPrompt, opts.systemPrompt, opts.maxTokens)
      return
  }
}

export async function* streamText(p: Provider, opts: RunOpts): AsyncGenerator<string> {
  const retries = opts.retries ?? DEFAULT_RETRIES
  let lastErr: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    let started = false
    try {
      for await (const chunk of streamProvider(p, opts)) {
        started = true
        yield chunk
      }
      return
    } catch (e) {
      if (started) throw e
      lastErr = e
      if (!isTransient(e) || attempt === retries) throw e
    }
    await sleep(backoffMs(attempt))
  }
  throw lastErr ?? new Error('Stream failed after retries')
}

export async function* streamWithFallback(
  primary: Provider,
  fallback: Provider,
  opts: RunOpts,
): AsyncGenerator<string> {
  let started = false
  try {
    for await (const chunk of streamText(primary, opts)) {
      started = true
      yield chunk
    }
    return
  } catch (e) {
    if (started) throw e
  }
  yield* streamText(fallback, opts)
}

async function runOnce(
  p: Provider,
  opts: RunOpts & { jsonMode?: boolean },
  timeoutMs: number,
): Promise<string> {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    if (p.kind === 'openai') {
      const client = getOpenAIClient(p.apiKey)
      const res = await client.chat.completions.create(
        {
          model: p.model,
          messages: [
            ...(opts.systemPrompt ? [{ role: 'system' as const, content: opts.systemPrompt }] : []),
            { role: 'user' as const, content: opts.userPrompt },
          ],
          max_tokens: opts.maxTokens,
          temperature: opts.temperature,
          ...(opts.jsonMode ? { response_format: { type: 'json_object' as const } } : {}),
        },
        { signal: ctl.signal },
      )
      return res.choices[0]?.message?.content ?? ''
    }
    let buf = ''
    for await (const chunk of streamProvider(p, opts)) {
      buf += chunk
    }
    return buf
  } finally {
    clearTimeout(timer)
  }
}

export async function generateText(
  p: Provider,
  opts: RunOpts & { jsonMode?: boolean },
): Promise<string> {
  const retries = opts.retries ?? DEFAULT_RETRIES
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS
  let lastErr: unknown

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await runOnce(p, opts, timeoutMs)
    } catch (e) {
      lastErr = e
      if (!isTransient(e) || attempt === retries) throw e
      await sleep(backoffMs(attempt))
    }
  }
  throw lastErr ?? new Error('Generation failed')
}

function extractJson(text: string): string {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim()
  if (cleaned.startsWith('{') || cleaned.startsWith('[')) return cleaned
  const m = cleaned.match(/[{[][\s\S]*[}\]]/)
  if (m) return m[0]
  throw new SyntaxError('AI response did not contain JSON')
}

export async function generateJSON<T = unknown>(
  p: Provider,
  opts: RunOpts,
  validate?: (v: unknown) => T,
): Promise<T> {
  const retries = opts.retries ?? DEFAULT_RETRIES
  let lastErr: unknown

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const text = await generateText(p, { ...opts, retries: 0, jsonMode: p.kind === 'openai' })
      const parsed = JSON.parse(extractJson(text)) as unknown
      return validate ? validate(parsed) : (parsed as T)
    } catch (e) {
      lastErr = e
      const transient = isTransient(e) || e instanceof SyntaxError
      if (!transient || attempt === retries) throw e
      await sleep(backoffMs(attempt))
    }
  }
  throw lastErr ?? new Error('JSON generation failed')
}
