'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import Header from '@/components/dashboard/Header'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { LanguageSelect } from '@/components/ui/LanguageSelect'
import { FactCheckPanel } from '@/components/ui/FactCheckPanel'
import { VideoStyleLibraryPicker, type AnyVideoStyle } from '@/components/ui/VideoStyleLibraryPicker'
import { getLanguage, type LanguageCode } from '@/lib/languages'
import { VIDEO_STYLES } from '@/lib/video-styles'
import { useBrand } from '@/components/brand/useBrand'
import BrandBadge from '@/components/brand/BrandBadge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import {
  ArrowLeft, ArrowRight, Loader2, Copy, Check, Save, Wand2, Video,
  Sparkles, RotateCcw, FileText, Clapperboard, Image as ImageIcon, Film,
} from 'lucide-react'
import { StoryboardTimeline } from '@/components/ui/StoryboardTimeline'

const STEPS = ['Language', 'Duration', 'Style', 'Story', 'Storyboard']

const VIDEO_MODELS = [
  { id: 'kling', label: 'Kling AI', desc: 'Realistic motion & physics' },
  { id: 'seedance', label: 'Seedance', desc: 'Stylized, rhythmic movement' },
  { id: 'veo', label: 'Google Veo', desc: 'High fidelity, cinematic' },
]

const DURATIONS = [10, 20, 30, 60, 90]
const CLIP_LENGTHS = [8, 10]

type Clip = {
  index: number
  duration: number
  video_prompt: string
  starting_image_prompt: string
  shot_description?: string
  voiceover_script?: string
  clip_description?: string
}

type StreamEvent =
  | { type: 'bible'; chunk: string }
  | { type: 'bible_done' }
  | { type: 'clips_start'; count: number }
  | { type: 'clip'; data: Clip }
  | { type: 'clip_failed'; index: number; message: string }
  | { type: 'done' }
  | { type: 'error'; message: string }

type ClipFailure = { index: number; message: string }

export default function VideoStudioPage() {
  const { activeBrand } = useBrand()
  const [step, setStep] = useState(0)
  const [language, setLanguage] = useState<LanguageCode | ''>('')

  useEffect(() => {
    if (!language && activeBrand?.defaultLanguage) {
      setLanguage(activeBrand.defaultLanguage as LanguageCode)
    }
  }, [activeBrand, language])
  const [totalDuration, setTotalDuration] = useState(30)
  const [clipLength, setClipLength] = useState(10)
  const [videoModel, setVideoModel] = useState('kling')
  const [styleId, setStyleId] = useState(VIDEO_STYLES[0].id)
  const [selectedStyle, setSelectedStyle] = useState<AnyVideoStyle>(VIDEO_STYLES[0])

  useEffect(() => {
    if (!activeBrand?.defaultVideoStyleId) return
    if (styleId !== VIDEO_STYLES[0].id) return
    const found = VIDEO_STYLES.find((s) => s.id === activeBrand.defaultVideoStyleId)
    if (found) { setStyleId(found.id); setSelectedStyle(found) }
  }, [activeBrand, styleId])
  const [story, setStory] = useState('')

  const [generating, setGenerating] = useState(false)
  const [bible, setBible] = useState('')
  const [clips, setClips] = useState<Clip[]>([])
  const [clipFailures, setClipFailures] = useState<ClipFailure[]>([])
  const [expectedClipCount, setExpectedClipCount] = useState(0)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState<string | null>(null)

  const clipCount = Math.ceil(totalDuration / clipLength)

  const canProceed = [
    () => !!language,
    () => true,
    () => !!styleId,
    () => !!story.trim(),
    () => true,
  ][step]?.()

  async function generate() {
    setGenerating(true)
    setBible('')
    setClips([])
    setClipFailures([])
    setError('')
    setStep(4)
    setExpectedClipCount(clipCount)

    try {
      const res = await fetch('/api/studio/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          totalDuration,
          clipLength,
          clipCount,
          videoModel,
          styleId,
          styleLabel: selectedStyle.label,
          styleDesc: selectedStyle.desc,
          styleCategory: selectedStyle.category,
          styleBibleHint: selectedStyle.bibleHint,
          styleKeywords: selectedStyle.keywords,
          story,
          brandId: activeBrand?.id,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? `Request failed: ${res.status}`)
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No response body')
      const decoder = new TextDecoder()
      let buffer = ''
      let localBible = ''
      const localClips: Clip[] = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const evt = JSON.parse(line) as StreamEvent
            if (evt.type === 'bible') { setBible((b) => b + evt.chunk); localBible += evt.chunk }
            else if (evt.type === 'clips_start') setExpectedClipCount(evt.count)
            else if (evt.type === 'clip') { setClips((prev) => [...prev, evt.data]); localClips.push(evt.data) }
            else if (evt.type === 'clip_failed') setClipFailures((prev) => [...prev, { index: evt.index, message: evt.message }])
            else if (evt.type === 'error') throw new Error(evt.message)
          } catch (err) {
            if (err instanceof SyntaxError) continue
            throw err
          }
        }
      }
      if (localBible || localClips.length) {
        const body = [
          `--- STYLE BIBLE ---\n\n${localBible}`,
          ...localClips.map(
            (c) => `--- CLIP ${c.index + 1} (${c.duration}s) ---\n\nDescription: ${c.clip_description ?? ''}\n\nShot: ${c.shot_description ?? ''}\n\nVIDEO PROMPT (${videoModel}):\n${c.video_prompt}\n\nSTARTING FRAME (Nano Banana):\n${c.starting_image_prompt}\n\nVOICEOVER SCRIPT (ElevenLabs):\n${c.voiceover_script ?? ''}`,
          ),
        ].join('\n\n')
        fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'video_storyboard',
            title: `Video: ${story.slice(0, 60)} (${totalDuration}s)`,
            content: body,
            promptUsed: story,
            model: `gpt-4o · ${videoModel}`,
            brandId: activeBrand?.id,
            tokensUsed: Math.ceil((story.length + body.length) / 4),
          }),
        }).then(() => toast.success('Saved to history'))
          .catch((e) => console.error('History save failed:', e))
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setGenerating(false)
    }
  }

  async function saveHistory() {
    if (!bible || !clips.length) return
    const body = [
      `--- STYLE BIBLE ---\n\n${bible}`,
      ...clips.map(
        (c) =>
          `--- CLIP ${c.index + 1} (${c.duration}s) ---\n\nDescription: ${c.clip_description ?? ''}\n\nShot: ${c.shot_description ?? ''}\n\nVIDEO PROMPT (${videoModel}):\n${c.video_prompt}\n\nSTARTING FRAME (Nano Banana):\n${c.starting_image_prompt}\n\nVOICEOVER SCRIPT (ElevenLabs):\n${c.voiceover_script ?? ''}`,
      ),
    ].join('\n\n')

    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'video_storyboard',
        title: `Video: ${story.slice(0, 60)} (${totalDuration}s, ${getLanguage(language).label})`,
        content: body,
        promptUsed: story,
        model: `gpt-4o · ${videoModel}`,
        brandId: activeBrand?.id,
        tokensUsed: Math.ceil((story.length + body.length) / 4),
      }),
    })
    toast.success('Saved to history')
  }

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  function reset() {
    setStep(0)
    setLanguage('')
    setTotalDuration(30)
    setClipLength(10)
    setVideoModel('kling')
    setStyleId(VIDEO_STYLES[0].id)
    setStory('')
    setBible('')
    setClips([])
    setClipFailures([])
    setError('')
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header title="Video" description="Plan a multi-clip video with a locked style bible" />
      <StepIndicator steps={STEPS} current={step} onStepClick={(i) => { if (i < step) setStep(i) }} />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">
          <div className="mb-4"><BrandBadge /></div>
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="lang" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                <StepHeading icon={Sparkles} title="Choose your story language"
                  subtitle="Your story can be written in any of these; all prompts are generated in English for the video models." />
                <LanguageSelect value={language} onChange={setLanguage} />
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="duration" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-8">
                <StepHeading icon={Clapperboard} title="Set duration & target model"
                  subtitle={`${clipCount} clip${clipCount === 1 ? '' : 's'} × ${clipLength}s each`} />

                <div className="space-y-3">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Total duration
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DURATIONS.map((d) => (
                      <Button key={d} variant="ghost" onClick={() => setTotalDuration(d)}
                        className="px-5 py-3 h-auto text-sm font-semibold"
                        style={{
                          background: totalDuration === d ? 'var(--primary-glow)' : 'var(--bg)',
                          border: `1px solid ${totalDuration === d ? 'var(--primary)' : 'var(--border)'}`,
                          color: totalDuration === d ? 'var(--primary-hover)' : 'var(--fg-muted)',
                        }}>
                        {d}s
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Clip length (max per generation)
                  </label>
                  <div className="flex gap-2">
                    {CLIP_LENGTHS.map((l) => (
                      <Button key={l} variant="ghost" onClick={() => setClipLength(l)}
                        className="flex-1 py-3 h-auto text-sm font-semibold max-w-[140px]"
                        style={{
                          background: clipLength === l ? 'var(--primary-glow)' : 'var(--bg)',
                          border: `1px solid ${clipLength === l ? 'var(--primary)' : 'var(--border)'}`,
                          color: clipLength === l ? 'var(--primary-hover)' : 'var(--fg-muted)',
                        }}>
                        {l} seconds
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Target video model
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {VIDEO_MODELS.map((m) => (
                      <Card
                        key={m.id}
                        className={cn('cursor-pointer text-left transition-all', videoModel === m.id && 'border-primary')}
                        style={{ background: videoModel === m.id ? 'var(--primary-glow)' : undefined }}
                        onClick={() => setVideoModel(m.id)}
                      >
                        <CardContent className="p-4">
                          <p className="text-sm font-semibold mb-1">{m.label}</p>
                          <p className="text-xs text-muted-foreground">{m.desc}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl p-4 text-sm flex items-center gap-2"
                  style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}>
                  <Film className="w-4 h-4 shrink-0" style={{ color: 'var(--primary)' }} />
                  Total video: <span style={{ color: 'var(--fg)' }}>{totalDuration}s</span> · split into{' '}
                  <span style={{ color: 'var(--fg)' }}>{clipCount} clip{clipCount === 1 ? '' : 's'}</span> of {clipLength}s each
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="style" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                <StepHeading icon={Wand2} title="Pick a visual style"
                  subtitle="Curated from awesome-seedance, seedance-2-prompts, and the cinematic-AI archive — each preset locks lens, lighting, palette, and motion into the bible." />
                <VideoStyleLibraryPicker
                  value={styleId}
                  onChange={(id, style) => { setStyleId(id); setSelectedStyle(style) }}
                />
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="story" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                <StepHeading icon={FileText} title="Tell your story"
                  subtitle="Paste a story or write a brief. The model will split it into shots and enforce consistency." />
                <Textarea
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  placeholder="A young Mexican cyclist wakes at dawn in a small pueblo, rides through misty hills toward the sea, and meets a stray dog who joins him on the coast road…"
                  rows={14}
                  className="resize-none leading-relaxed"
                />
                <p className="text-xs text-muted-foreground">
                  {story.trim().split(/\s+/).filter(Boolean).length} words · will produce {clipCount} shot{clipCount === 1 ? '' : 's'}
                </p>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="results" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                <StepHeading icon={Clapperboard}
                  title={generating ? 'Building storyboard…' : 'Storyboard ready'}
                  subtitle={generating
                    ? `Generating style bible, then ${expectedClipCount} clip${expectedClipCount === 1 ? '' : 's'} for ${videoModel}`
                    : `${clips.length} clip${clips.length === 1 ? '' : 's'} · total ${totalDuration}s · target: ${videoModel}`} />

                {error && (
                  <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}>
                    {error}
                  </div>
                )}

                <Card className="overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0 px-5 py-3 border-b">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                        <FileText className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-sm font-medium">Style Bible</span>
                      {generating && bible && clips.length === 0 && <span className="shimmer-text text-xs">writing…</span>}
                    </div>
                    {bible && (
                      <Button variant="outline" size="sm" onClick={() => copy(bible, 'bible')}>
                        {copied === 'bible'
                          ? <><Check className="w-3.5 h-3.5 mr-1" /> Copied</>
                          : <><Copy className="w-3.5 h-3.5 mr-1" /> Copy</>}
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="p-5 min-h-[120px]">
                    {!bible && generating ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" /> Generating…
                      </div>
                    ) : (
                      <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">{bible}</pre>
                    )}
                  </CardContent>
                </Card>

                <StoryboardTimeline clips={clips} />

                {generating && expectedClipCount > 0 && (
                  <div className="space-y-1.5">
                    <Progress value={(clips.length / expectedClipCount) * 100} className="h-1" />
                    <p className="text-xs text-muted-foreground">
                      {clips.length > 0
                        ? `${clips.length} of ${expectedClipCount} clips ready…`
                        : 'Planning clips…'}
                    </p>
                  </div>
                )}

                {clipFailures.map((f) => (
                  <div key={f.index} className="text-sm rounded-xl p-3"
                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--danger)' }}>
                    Clip {f.index + 1} failed: {f.message}
                  </div>
                ))}

                {language && (
                  <FactCheckPanel
                    triggerCheck={!generating && clips.length > 0}
                    sourceText={story}
                    language={language as LanguageCode}
                    context="User-supplied story for a multi-clip video sequence."
                    applyLabel="Replace story & rebuild"
                    onApplyFictional={(text) => {
                      setStory(text)
                      setStep(3)
                    }}
                  />
                )}

                {!generating && clips.length > 0 && (
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" onClick={saveHistory}>
                      <Save className="w-4 h-4 mr-2" /> Save to history
                    </Button>
                    <Button variant="outline" onClick={reset}>
                      <RotateCcw className="w-4 h-4 mr-2" /> Start over
                    </Button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {step < 4 && (
        <div className="px-8 py-4 border-t shrink-0 flex items-center justify-between"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
          <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep((s) => Math.min(4, s + 1))} disabled={!canProceed}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}>
              Next <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button onClick={generate} disabled={!canProceed || generating}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}>
              <Wand2 className="w-4 h-4 mr-1.5" /> Build storyboard
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

function StepHeading({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm mt-0.5 text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  )
}

function PromptBlock({
  icon: Icon, label, accent, glow, text, copyKey, copied, onCopy,
}: {
  icon: React.ElementType
  label: string
  accent: string
  glow: string
  text: string
  copyKey: string
  copied: string | null
  onCopy: (t: string) => void
}) {
  return (
    <div className="rounded-xl p-4" style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded flex items-center justify-center" style={{ background: glow, color: accent }}>
            <Icon className="w-3 h-3" />
          </div>
          <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: accent }}>{label}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={() => onCopy(text)} className="h-auto py-0.5 px-2 text-[11px]">
          {copied === copyKey
            ? <><Check className="w-3 h-3 mr-1" style={{ color: 'var(--success)' }} /> Copied</>
            : <><Copy className="w-3 h-3 mr-1" /> Copy</>}
        </Button>
      </div>
      <p className="text-xs leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--fg)' }}>{text}</p>
    </div>
  )
}
