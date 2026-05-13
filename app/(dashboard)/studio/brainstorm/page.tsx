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
import { WRITING_PROMPTS, type LibraryWritingPrompt } from '@/lib/prompt-library'
import {
  ArrowLeft, ArrowRight, Loader2, Copy, Check, Save, Wand2,
  Sparkles, RotateCcw, BookOpen, FileText, Lightbulb, PenTool, Megaphone,
} from 'lucide-react'

const STEPS = ['Language', 'Brief', 'Style', 'Ideas']

const GENRES = [
  'Drama', 'Sci-Fi', 'Thriller', 'Romance', 'Horror', 'Comedy',
  'Lifestyle', 'Wellness', 'Marketing', 'Editorial', 'Documentary',
]

const PROMPT_ICON_MAP: Record<string, React.ElementType> = {
  BookOpen,
  FileText,
  Megaphone,
  PenTool,
  Lightbulb,
}

export default function BrainstormStudioPage() {
  const { activeBrand } = useBrand()
  const [step, setStep] = useState(0)
  const [language, setLanguage] = useState<LanguageCode | ''>('')

  useEffect(() => {
    if (!language && activeBrand?.defaultLanguage) {
      setLanguage(activeBrand.defaultLanguage as LanguageCode)
    }
  }, [activeBrand, language])

  const [topic, setTopic] = useState('')
  const [genre, setGenre] = useState('')
  const [promptStyle, setPromptStyle] = useState<string>('brainstorming-session')

  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const canProceed = [
    () => !!language,
    () => !!topic.trim(),
    () => true,
    () => true,
  ][step]?.()

  async function generate() {
    setGenerating(true)
    setResult('')
    setError('')
    setStep(3)

    try {
      const res = await fetch('/api/studio/brainstorm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          genre: genre || undefined,
          language: language || undefined,
          promptStyle,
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

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setResult((r) => r + decoder.decode(value, { stream: true }))
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setGenerating(false)
    }
  }

  async function saveHistory() {
    if (!result) return
    const styleName = WRITING_PROMPTS.find((p) => p.id === promptStyle)?.name ?? promptStyle
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'brainstorm',
        title: `Brainstorm — ${topic.slice(0, 60)}${topic.length > 60 ? '…' : ''} (${styleName})`,
        content: result,
        promptUsed: topic.slice(0, 500),
        model: 'gpt-4o',
        brandId: activeBrand?.id,
        tokensUsed: Math.ceil((topic.length + result.length) / 4),
      }),
    })
    toast.success('Saved to history')
  }

  function copy() {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() {
    setStep(0)
    setLanguage('')
    setTopic('')
    setGenre('')
    setPromptStyle('brainstorming-session')
    setResult('')
    setError('')
  }

  const activeStyle = WRITING_PROMPTS.find((p) => p.id === promptStyle)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header
        title="Brainstorm"
        description="Generate story ideas, content angles, and creative concepts with GPT-4o"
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
            {/* Step 0 — Language */}
            {step === 0 && (
              <motion.div key="lang"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={Sparkles}
                  title="Choose your output language"
                  subtitle="Ideas will be generated in the language you select."
                />
                <LanguageSelect value={language} onChange={setLanguage} />
              </motion.div>
            )}

            {/* Step 1 — Brief */}
            {step === 1 && (
              <motion.div key="brief"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={Lightbulb}
                  title="What do you want to brainstorm?"
                  subtitle="Describe your topic, theme, or creative challenge. The more context you give, the richer the ideas."
                />

                <div className="space-y-4">
                  <Textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. A short story about a street photographer who discovers their photos predict the future… or a lifestyle post about morning routines that actually stick…"
                    rows={6}
                    className="resize-none leading-relaxed"
                  />

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Genre / Content type <span className="normal-case font-normal">(optional)</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {GENRES.map((g) => (
                        <button
                          key={g}
                          onClick={() => setGenre(genre === g ? '' : g)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                          style={{
                            background: genre === g ? 'var(--primary-glow)' : 'var(--card)',
                            border: `1px solid ${genre === g ? 'var(--primary)' : 'var(--border)'}`,
                            color: genre === g ? 'var(--primary)' : 'var(--fg-muted)',
                          }}
                        >
                          {g}
                        </button>
                      ))}
                      <Input
                        value={GENRES.includes(genre) ? '' : genre}
                        onChange={(e) => setGenre(e.target.value)}
                        placeholder="Custom…"
                        className="w-28 h-7 text-xs px-3 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2 — Style */}
            {step === 2 && (
              <motion.div key="style"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={Wand2}
                  title="Choose a writing approach"
                  subtitle="Pick the prompt style that best matches your creative goal. Each uses a different ideation lens."
                />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {WRITING_PROMPTS.map((p) => {
                    const selected = promptStyle === p.id
                    const Icon = PROMPT_ICON_MAP[p.icon] ?? Wand2
                    return (
                      <button
                        key={p.id}
                        onClick={() => setPromptStyle(p.id)}
                        className="text-left rounded-2xl p-5 transition-all relative"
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
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                            style={{
                              background: selected ? 'var(--accent)' : 'var(--bg-2)',
                              color: selected ? 'white' : 'var(--fg-muted)',
                            }}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-sm font-semibold">{p.name}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider font-medium ml-auto"
                            style={{ background: 'var(--bg-2)', color: 'var(--fg-subtle)' }}>
                            {p.category}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{p.description}</p>
                      </button>
                    )
                  })}
                </div>

                <div className="p-4 rounded-xl text-xs flex items-start gap-2"
                  style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>
                  <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>All styles use <strong>GPT-4o</strong> — make sure your OpenAI API key is configured in Settings.</span>
                </div>
              </motion.div>
            )}

            {/* Step 3 — Results */}
            {step === 3 && (
              <motion.div key="results"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={Sparkles}
                  title={generating ? 'Generating ideas…' : 'Your ideas are ready'}
                  subtitle={
                    generating
                      ? `Running ${activeStyle?.name ?? 'brainstorm'} approach in ${getLanguage(language).label}…`
                      : `Generated with ${activeStyle?.name ?? 'Brainstorm'} approach in ${getLanguage(language).label}.`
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
                        style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>
                        <Lightbulb className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-sm font-medium">
                        {activeStyle?.name ?? 'Brainstorm'} — {getLanguage(language).label}
                      </span>
                      {generating && result && (
                        <span className="shimmer-text text-xs">generating…</span>
                      )}
                    </div>
                    {result && !generating && (
                      <Button variant="outline" size="sm" onClick={copy}>
                        {copied
                          ? <><Check className="w-3.5 h-3.5 mr-1.5" /> Copied</>
                          : <><Copy className="w-3.5 h-3.5 mr-1.5" /> Copy</>}
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="pt-4 min-h-[200px]">
                    {generating && !result ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" /> Generating…
                      </div>
                    ) : (
                      <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">
                        {result}
                        {generating && (
                          <motion.span
                            animate={{ opacity: [1, 0] }}
                            transition={{ repeat: Infinity, duration: 0.8 }}
                            className="inline-block w-0.5 h-4 ml-0.5 align-middle"
                            style={{ background: 'var(--accent)' }}
                          />
                        )}
                      </pre>
                    )}
                  </CardContent>
                </Card>

                {!generating && result && (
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
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
            >
              Next <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button
              onClick={generate}
              disabled={generating}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
            >
              {generating && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              <Lightbulb className="w-4 h-4 mr-1.5" /> Generate Ideas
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
