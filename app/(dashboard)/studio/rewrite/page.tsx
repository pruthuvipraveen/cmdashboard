'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '@/components/dashboard/Header'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { LanguageSelect } from '@/components/ui/LanguageSelect'
import { getLanguage, type LanguageCode } from '@/lib/languages'
import { useBrand } from '@/components/brand/useBrand'
import BrandBadge from '@/components/brand/BrandBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { toast } from 'sonner'
import {
  ArrowLeft, ArrowRight, Loader2, Copy, Check, Save, Wand2, FileText,
  Sparkles, RotateCcw, Database, Pen, Gauge, BookOpen, Lightbulb,
  PenTool, Megaphone,
} from 'lucide-react'
import { WRITING_PROMPTS, type LibraryWritingPrompt } from '@/lib/prompt-library'

type Sample = {
  id: number
  title: string
  content: string
  genre: string | null
  tags: string | null
}

type Intensity = 'light' | 'moderate' | 'aggressive'

const STEPS = ['Language', 'Source', 'Intensity', 'Result']

const INTENSITY_OPTIONS: { id: Intensity; title: string; description: string }[] = [
  {
    id: 'light',
    title: 'Light',
    description: 'Fresh word choice and rhythm. Same structure, same length. Best for content that already reads well.',
  },
  {
    id: 'moderate',
    title: 'Moderate',
    description: 'Reorder sentences, swap idioms and metaphors, vary structures. Same arc, distinctly new prose.',
  },
  {
    id: 'aggressive',
    title: 'Aggressive',
    description: 'Restructure sections, replace examples, recast voice and pacing. Reads as an original composition.',
  },
]

const PROMPT_ICON_MAP: Record<string, React.ElementType> = {
  BookOpen,
  FileText,
  Megaphone,
  PenTool,
  Lightbulb,
}

export default function RewriteStudioPage() {
  const { activeBrand } = useBrand()
  const [step, setStep] = useState(0)
  const [language, setLanguage] = useState<LanguageCode | ''>('')

  useEffect(() => {
    if (!language && activeBrand?.defaultLanguage) {
      setLanguage(activeBrand.defaultLanguage as LanguageCode)
    }
  }, [activeBrand, language])

  const [sourceMode, setSourceMode] = useState<'paste' | 'library'>('paste')
  const [sourceTitle, setSourceTitle] = useState('')
  const [sourceText, setSourceText] = useState('')
  const [samples, setSamples] = useState<Sample[]>([])
  const [sampleSearch, setSampleSearch] = useState('')
  const [selectedSample, setSelectedSample] = useState<Sample | null>(null)
  const [samplesLoading, setSamplesLoading] = useState(false)

  const [intensity, setIntensity] = useState<Intensity>('moderate')
  const [preserveFacts, setPreserveFacts] = useState(true)
  const [writingStyle, setWritingStyle] = useState<string | null>(null)

  const [generating, setGenerating] = useState(false)
  const [rewritten, setRewritten] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (step !== 1 || sourceMode !== 'library') return
    setSamplesLoading(true)
    const qs = sampleSearch ? `?search=${encodeURIComponent(sampleSearch)}` : ''
    fetch(`/api/samples${qs}`)
      .then((r) => r.json())
      .then((d) => setSamples(d.samples ?? []))
      .finally(() => setSamplesLoading(false))
  }, [step, sourceMode, sampleSearch])

  const canProceed = [
    () => !!language,
    () => (sourceMode === 'paste' ? !!sourceText.trim() : !!selectedSample),
    () => true,
    () => true,
  ][step]?.()

  function resolvedSource(): { title: string; content: string } {
    if (sourceMode === 'library' && selectedSample) {
      return { title: selectedSample.title, content: selectedSample.content }
    }
    return { title: sourceTitle.trim() || 'Untitled', content: sourceText }
  }

  async function generate() {
    setGenerating(true)
    setRewritten('')
    setError('')
    setStep(3)

    const src = resolvedSource()

    try {
      const res = await fetch('/api/studio/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: src.content,
          language,
          intensity,
          preserveFacts,
          brandId: activeBrand?.id,
          writingStyle: writingStyle ?? undefined,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? `Request failed: ${res.status}`)
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No response body')
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        setRewritten((r) => r + chunk)
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setGenerating(false)
    }
  }

  async function saveHistory() {
    if (!rewritten) return
    const src = resolvedSource()
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'content_rewrite',
        title: `${src.title} — Rewrite (${getLanguage(language).label}, ${intensity}${writingStyle ? `, ${WRITING_PROMPTS.find(p => p.id === writingStyle)?.name}` : ''})`,
        content: rewritten,
        promptUsed: src.content.slice(0, 500),
        model: writingStyle ? 'gpt-4o' : 'deepseek-chat',
        brandId: activeBrand?.id,
        tokensUsed: Math.ceil((src.content.length + rewritten.length) / 4),
      }),
    })
    toast.success('Saved to history')
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() {
    setStep(0)
    setLanguage('')
    setSourceTitle('')
    setSourceText('')
    setSelectedSample(null)
    setSourceMode('paste')
    setIntensity('moderate')
    setPreserveFacts(true)
    setRewritten('')
    setError('')
    setWritingStyle(null)
  }

  const sourceWordCount = resolvedSource().content.trim().split(/\s+/).filter(Boolean).length

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header
        title="Rewrite"
        description="Produce an original-voice version of any source text"
      />
      <StepIndicator
        steps={STEPS}
        current={step}
        onStepClick={(i) => { if (i < step) setStep(i) }}
      />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">
          <div className="mb-4"><BrandBadge /></div>
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="lang"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={Sparkles}
                  title="Choose your output language"
                  subtitle="Rewrite in any of the five supported locales — translation and rewriting happen in one pass."
                />
                <LanguageSelect value={language} onChange={setLanguage} />
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="source"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={FileText}
                  title="Add the source text"
                  subtitle="Paste content directly or pick from your library."
                />

                <div className="flex gap-2 p-1 rounded-xl w-fit" style={{ background: 'var(--bg-2)' }}>
                  {(['paste', 'library'] as const).map((mode) => (
                    <button key={mode} onClick={() => setSourceMode(mode)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all"
                      style={{
                        background: sourceMode === mode ? 'var(--card)' : 'transparent',
                        color: sourceMode === mode ? 'var(--accent)' : 'var(--fg-muted)',
                      }}>
                      {mode === 'paste' ? <Pen className="w-3.5 h-3.5" /> : <Database className="w-3.5 h-3.5" />}
                      {mode === 'paste' ? 'Paste content' : 'Pick from library'}
                    </button>
                  ))}
                </div>

                {sourceMode === 'paste' ? (
                  <div className="space-y-3">
                    <Input
                      value={sourceTitle}
                      onChange={(e) => setSourceTitle(e.target.value)}
                      placeholder="Optional title"
                    />
                    <Textarea
                      value={sourceText}
                      onChange={(e) => setSourceText(e.target.value)}
                      placeholder="Paste the content you want rewritten…"
                      rows={14}
                      className="resize-none leading-relaxed"
                    />
                    <p className="text-xs text-muted-foreground">{sourceWordCount} words</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Input
                      value={sampleSearch}
                      onChange={(e) => setSampleSearch(e.target.value)}
                      placeholder="Search samples…"
                    />
                    {samplesLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--primary)' }} />
                      </div>
                    ) : samples.length === 0 ? (
                      <div className="py-12 text-center text-sm text-muted-foreground">
                        No samples found. Add some via{' '}
                        <span style={{ color: 'var(--primary)' }}>Library → Sample Content</span>.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {samples.map((s) => {
                          const selected = selectedSample?.id === s.id
                          return (
                            <button key={s.id} onClick={() => setSelectedSample(selected ? null : s)}
                              className="text-left rounded-2xl p-4 transition-all relative"
                              style={{
                                background: selected ? 'var(--primary-glow)' : 'var(--card)',
                                border: `1px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                              }}>
                              {selected && (
                                <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                                  style={{ background: 'var(--primary)' }}>
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              )}
                              <div className="flex items-center gap-2 mb-2 flex-wrap">
                                {s.genre && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded-full"
                                    style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}>
                                    {s.genre}
                                  </span>
                                )}
                              </div>
                              <h3 className="text-sm font-semibold mb-2">{s.title}</h3>
                              <p className="text-xs leading-relaxed line-clamp-3 text-muted-foreground">
                                {s.content.slice(0, 200)}…
                              </p>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="intensity"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={Gauge}
                  title="Choose rewrite intensity"
                  subtitle="How far should the rewrite move from the source?"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {INTENSITY_OPTIONS.map((opt) => {
                    const selected = intensity === opt.id
                    return (
                      <button key={opt.id} onClick={() => setIntensity(opt.id)}
                        className="text-left rounded-2xl p-5 transition-all relative"
                        style={{
                          background: selected ? 'var(--primary-glow)' : 'var(--card)',
                          border: `1px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                        }}>
                        {selected && (
                          <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ background: 'var(--primary)' }}>
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                        <h3 className="text-sm font-semibold mb-2">{opt.title}</h3>
                        <p className="text-xs leading-relaxed text-muted-foreground">{opt.description}</p>
                      </button>
                    )
                  })}
                </div>

                <label className="flex items-start gap-3 p-4 rounded-xl cursor-pointer border"
                  style={{ background: 'var(--card)' }}>
                  <input
                    type="checkbox"
                    checked={preserveFacts}
                    onChange={(e) => setPreserveFacts(e.target.checked)}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="text-sm font-medium">
                      Preserve all facts, names, numbers, and direct quotes
                    </div>
                    <div className="text-xs mt-0.5 text-muted-foreground">
                      Recommended. Turn off only if you want the rewrite to generalize away minor specifics.
                    </div>
                  </div>
                </label>

                {/* Writing Style from Prompt Library */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    <span className="text-sm font-semibold">Writing Style</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>
                      GPT-4o
                    </span>
                    <span className="text-xs text-muted-foreground">— optional overlay from the prompt library</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* None option */}
                    <button
                      onClick={() => setWritingStyle(null)}
                      className="text-left rounded-2xl p-4 transition-all relative"
                      style={{
                        background: writingStyle === null ? 'var(--primary-glow)' : 'var(--card)',
                        border: `1px solid ${writingStyle === null ? 'var(--primary)' : 'var(--border)'}`,
                      }}
                    >
                      {writingStyle === null && (
                        <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                          style={{ background: 'var(--primary)' }}>
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                      <div className="flex items-center gap-2 mb-1.5">
                        <Wand2 className="w-3.5 h-3.5" style={{ color: 'var(--fg-muted)' }} />
                        <span className="text-sm font-semibold">Default</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Standard rewrite using DeepSeek. No extra style layer.
                      </p>
                    </button>
                    {/* Library prompts */}
                    {WRITING_PROMPTS.map((p) => {
                      const selected = writingStyle === p.id
                      const Icon = PROMPT_ICON_MAP[p.icon] ?? Wand2
                      return (
                        <button
                          key={p.id}
                          onClick={() => setWritingStyle(selected ? null : p.id)}
                          className="text-left rounded-2xl p-4 transition-all relative"
                          style={{
                            background: selected ? 'var(--accent-glow)' : 'var(--card)',
                            border: `1px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                          }}
                        >
                          {selected && (
                            <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                              style={{ background: 'var(--accent)' }}>
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          )}
                          <div className="flex items-center gap-2 mb-1.5">
                            <Icon className="w-3.5 h-3.5" style={{ color: selected ? 'var(--accent)' : 'var(--fg-muted)' }} />
                            <span className="text-sm font-semibold">{p.name}</span>
                            <span className="text-[9px] px-1 py-0.5 rounded uppercase tracking-wider font-medium"
                              style={{ background: 'var(--bg-2)', color: 'var(--fg-subtle)' }}>
                              {p.category}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                            {p.description}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                  {writingStyle && (
                    <p className="text-xs px-1" style={{ color: 'var(--accent)' }}>
                      ✦ Writing style active — rewrite will use GPT-4o with the {WRITING_PROMPTS.find(p => p.id === writingStyle)?.name} prompt layer
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="results"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={Sparkles}
                  title={generating ? 'Rewriting…' : 'Your rewrite is ready'}
                  subtitle={
                    generating
                      ? 'Producing an original-voice version of your source text.'
                      : `Rewritten in ${getLanguage(language).label} at ${intensity} intensity.`
                  }
                />

                {error && (
                  <div className="p-4 rounded-xl text-sm"
                    style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}>
                    {error}
                  </div>
                )}

                <Card className="bg-muted/30">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0 px-5 py-3 border-b">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-sm font-medium">
                        Rewritten — {getLanguage(language).label}
                      </span>
                      {generating && rewritten && <span className="shimmer-text text-xs">writing…</span>}
                    </div>
                    {rewritten && !generating && (
                      <Button variant="outline" size="sm" onClick={() => copy(rewritten)}>
                        {copied ? <><Check className="w-3.5 h-3.5 mr-1.5" /> Copied</> : <><Copy className="w-3.5 h-3.5 mr-1.5" /> Copy</>}
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="pt-4 min-h-[200px]">
                    {generating && !rewritten ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" /> Generating…
                      </div>
                    ) : (
                      <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">
                        {rewritten}
                        {generating && (
                          <motion.span
                            animate={{ opacity: [1, 0] }}
                            transition={{ repeat: Infinity, duration: 0.8 }}
                            className="inline-block w-0.5 h-4 ml-0.5 align-middle"
                            style={{ background: 'var(--primary)' }}
                          />
                        )}
                      </pre>
                    )}
                  </CardContent>
                </Card>

                {!generating && rewritten && (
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

      {step < 3 && (
        <div className="px-8 py-4 border-t shrink-0 flex items-center justify-between"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </Button>

          {step < 2 ? (
            <Button
              onClick={() => setStep((s) => Math.min(3, s + 1))}
              disabled={!canProceed}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
            >
              Next <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button
              onClick={generate}
              disabled={!canProceed || generating}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
            >
              {generating && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              <Wand2 className="w-4 h-4 mr-1.5" /> Rewrite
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
