const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta'
export const GEMINI_FACT_CHECK_MODEL = 'gemini-2.5-flash-lite'

export type FactCheckVerdict = 'pass' | 'fail' | 'fictional'

export type FactCheckResult = {
  verdict: FactCheckVerdict
  summary: string
  issues: string[]
  citations: string[]
}

export async function testGeminiKey(apiKey: string): Promise<boolean> {
  try {
    const res = await fetch(`${GEMINI_BASE}/models?key=${encodeURIComponent(apiKey)}`, {
      signal: AbortSignal.timeout(10000),
    })
    return res.ok
  } catch {
    return false
  }
}

const FACT_CHECK_SYSTEM = `You are a strict fact-checking assistant with live Google Search access.

Decide one of three verdicts for the provided content:

- "fictional": The content is set in an invented world or uses made-up characters, places, or events (e.g., sci-fi, fantasy, original characters, fictional locations, alternate history clearly framed as fiction). NO fact-checking is required.
- "pass": The content makes verifiable real-world claims about real people, places, organizations, events, science, or history, AND every claim you could verify is accurate.
- "fail": The content makes claims about the real world that are inaccurate, misleading, fabricated, or contradicted by reliable sources.

Search the web before deciding pass/fail. Be objective and literal — do not infer creative intent if real names appear.

Output ONLY a single JSON object on a single line, with this exact shape, and nothing else:
{"verdict":"fictional|pass|fail","summary":"one short sentence","issues":["specific claim X is wrong because Y", ...]}

For pass and fictional, "issues" must be an empty array. For fail, list each problematic claim concretely. Do not wrap in markdown fences. Do not add commentary.`

export async function factCheck(
  apiKey: string,
  content: string,
  contextHint?: string,
): Promise<FactCheckResult> {
  const userPrompt = `${contextHint ? `Context: ${contextHint}\n\n---\n\n` : ''}Content to evaluate:\n\n${content.slice(0, 6000)}`

  const body = {
    systemInstruction: { parts: [{ text: FACT_CHECK_SYSTEM }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    tools: [{ googleSearch: {} }],
    generationConfig: {
      temperature: 0.0,
      maxOutputTokens: 1024,
    },
  }

  const res = await fetch(
    `${GEMINI_BASE}/models/${GEMINI_FACT_CHECK_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45000),
    },
  )

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`Gemini ${res.status}: ${errText.slice(0, 200) || res.statusText}`)
  }

  const data = (await res.json()) as GeminiResponse
  const parts = data?.candidates?.[0]?.content?.parts ?? []
  const text = parts.map((p) => p.text ?? '').join('').trim()

  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim()

  const match = cleaned.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('Fact-check response did not contain JSON')

  const parsed = JSON.parse(match[0]) as Partial<FactCheckResult>
  const verdict = parsed.verdict
  if (verdict !== 'pass' && verdict !== 'fail' && verdict !== 'fictional') {
    throw new Error(`Invalid verdict from fact-checker: ${String(verdict)}`)
  }

  return {
    verdict,
    summary: typeof parsed.summary === 'string' ? parsed.summary : '',
    issues: Array.isArray(parsed.issues) ? parsed.issues.filter((s): s is string => typeof s === 'string') : [],
    citations: extractCitations(data),
  }
}

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> }
    groundingMetadata?: {
      groundingChunks?: Array<{ web?: { uri?: string; url?: string; title?: string } }>
    }
  }>
}

function extractCitations(data: GeminiResponse): string[] {
  const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks
  if (!Array.isArray(chunks)) return []
  return chunks
    .map((c) => c?.web?.uri ?? c?.web?.url ?? '')
    .filter((s) => s.length > 0)
}
