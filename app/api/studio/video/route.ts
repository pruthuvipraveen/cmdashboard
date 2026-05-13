import { auth } from '@/lib/auth'
import { initDb } from '@/lib/db'
import { getAppSettings } from '@/lib/app-settings'
import { generateJSON, streamText, streamWithFallback, type Provider } from '@/lib/ai/runner'
import { videoBiblePrompt, videoClipPrompt } from '@/lib/ai/prompts/video'
import { getBrandVoiceInjection, loadBrand } from '@/lib/brands'

type Clip = {
  index: number
  duration: number
  shot_description: string
  video_prompt: string
  starting_image_prompt: string
  voiceover_script: string
  clip_description: string
}

type StreamEvent =
  | { type: 'bible'; chunk: string }
  | { type: 'bible_done' }
  | { type: 'clips_start'; count: number }
  | { type: 'clip'; data: Clip }
  | { type: 'clip_failed'; index: number; message: string }
  | { type: 'done' }
  | { type: 'error'; message: string }

function encodeEvent(evt: StreamEvent, encoder: TextEncoder): Uint8Array {
  return encoder.encode(JSON.stringify(evt) + '\n')
}

function validateClip(v: unknown): {
  shot_description: string
  video_prompt: string
  starting_image_prompt: string
  voiceover_script: string
  clip_description: string
} {
  if (!v || typeof v !== 'object') throw new Error('Clip response is not an object')
  const o = v as Record<string, unknown>
  const sd = typeof o.shot_description === 'string' ? o.shot_description.trim() : ''
  const vp = typeof o.video_prompt === 'string' ? o.video_prompt.trim() : ''
  const ip = typeof o.starting_image_prompt === 'string' ? o.starting_image_prompt.trim() : ''
  const vo = typeof o.voiceover_script === 'string' ? o.voiceover_script.trim() : ''
  const cd = typeof o.clip_description === 'string' ? o.clip_description.trim() : ''
  if (!vp || !ip) throw new Error('Clip is missing video_prompt or starting_image_prompt')
  return {
    shot_description: sd,
    video_prompt: vp,
    starting_image_prompt: ip,
    voiceover_script: vo,
    clip_description: cd,
  }
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const {
    totalDuration,
    clipLength,
    clipCount,
    videoModel,
    styleLabel,
    styleDesc,
    styleCategory,
    styleBibleHint,
    styleKeywords,
    story,
    brandId,
  } = await request.json()

  if (!story?.trim() || !clipCount) {
    return new Response(JSON.stringify({ error: 'Story and clip count are required' }), { status: 400 })
  }

  initDb()
  const cfg = await getAppSettings()
  const openaiKey = cfg?.openaiApiKey ?? process.env.OPENAI_API_KEY ?? ''
  const anthropicKey = cfg?.anthropicApiKey ?? process.env.ANTHROPIC_API_KEY ?? ''

  if (!openaiKey && !anthropicKey) {
    return new Response(
      JSON.stringify({ error: 'OpenAI or Anthropic API key required. Add one in Settings.' }),
      { status: 400 },
    )
  }

  const openaiProvider: Provider | null = openaiKey
    ? { kind: 'openai', apiKey: openaiKey, model: 'gpt-4o' }
    : null
  const anthropicProvider: Provider | null = anthropicKey
    ? { kind: 'anthropic', apiKey: anthropicKey, model: 'claude-sonnet-4-6' }
    : null

  const primary = openaiProvider ?? anthropicProvider!
  const fallback = openaiProvider && anthropicProvider ? anthropicProvider : null

  const brand = await loadBrand(typeof brandId === 'number' ? brandId : null)
  const brandVoice = getBrandVoiceInjection(brand)

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const biblePrompts = videoBiblePrompt({
          totalDuration,
          clipCount,
          clipLength,
          videoModel,
          styleLabel,
          styleDesc,
          styleCategory,
          styleBibleHint,
          styleKeywords,
          story,
        })

        const biblePromptsWithBrand = {
          ...biblePrompts,
          systemPrompt: biblePrompts.systemPrompt + brandVoice,
        }

        let bibleText = ''
        const bibleStream = fallback
          ? streamWithFallback(primary, fallback, {
              ...biblePromptsWithBrand,
              maxTokens: 1400,
              temperature: 0.6,
              retries: 1,
              timeoutMs: 90_000,
            })
          : streamText(primary, {
              ...biblePromptsWithBrand,
              maxTokens: 1400,
              temperature: 0.6,
              retries: 2,
              timeoutMs: 90_000,
            })

        for await (const chunk of bibleStream) {
          bibleText += chunk
          controller.enqueue(encodeEvent({ type: 'bible', chunk }, encoder))
        }

        if (!bibleText.trim()) {
          throw new Error('Style bible came back empty')
        }

        controller.enqueue(encodeEvent({ type: 'bible_done' }, encoder))
        controller.enqueue(encodeEvent({ type: 'clips_start', count: clipCount }, encoder))

        const generated: Clip[] = []

        for (let i = 0; i < clipCount; i++) {
          const previousSummary = generated
            .map((c) => `Clip ${c.index + 1}: ${c.shot_description}`)
            .join('\n')

          const clipPrompts = videoClipPrompt({
            bible: bibleText,
            story,
            clipIndex: i,
            clipCount,
            clipLength,
            videoModel,
            previousSummary,
          })

          try {
            const parsed = await generateJSON(
              primary,
              {
                ...clipPrompts,
                systemPrompt: clipPrompts.systemPrompt + brandVoice,
                maxTokens: 1400,
                temperature: 0.7,
                retries: 2,
                timeoutMs: 60_000,
              },
              validateClip,
            )

            const clip: Clip = {
              index: i,
              duration: clipLength,
              shot_description: parsed.shot_description,
              video_prompt: parsed.video_prompt,
              starting_image_prompt: parsed.starting_image_prompt,
              voiceover_script: parsed.voiceover_script,
              clip_description: parsed.clip_description,
            }
            generated.push(clip)
            controller.enqueue(encodeEvent({ type: 'clip', data: clip }, encoder))
          } catch (e) {
            const message = e instanceof Error ? e.message : 'Clip generation failed'
            controller.enqueue(encodeEvent({ type: 'clip_failed', index: i, message }, encoder))
          }
        }

        controller.enqueue(encodeEvent({ type: 'done' }, encoder))
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Generation failed'
        controller.enqueue(encodeEvent({ type: 'error', message }, encoder))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    },
  })
}
