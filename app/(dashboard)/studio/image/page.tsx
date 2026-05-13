'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import Header from '@/components/dashboard/Header'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { LanguageSelect } from '@/components/ui/LanguageSelect'
import { StyleLibraryPicker, type LibraryPrompt } from '@/components/ui/StyleLibraryPicker'
import { FactCheckPanel } from '@/components/ui/FactCheckPanel'
import { getLanguage, type LanguageCode } from '@/lib/languages'
import { useBrand } from '@/components/brand/useBrand'
import BrandBadge from '@/components/brand/BrandBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  ArrowLeft, ArrowRight, Loader2, Copy, Check, Save, Wand2,
  Image as ImageIcon, Sparkles, RotateCcw, Pen, BarChart3,
  ChevronDown, ChevronUp, AlertTriangle, RefreshCw,
} from 'lucide-react'

type CritiqueScores = { subject: number; style: number; lighting: number; composition: number; mood: number }
type CritiqueResult = { scores: CritiqueScores; total: number; weaknesses: string[]; refined_prompt: string }

const STEPS = ['Language', 'Style', 'Brief', 'Result']

export default function ImageStudioPage() {
  const { activeBrand } = useBrand()
  const [step, setStep] = useState(0)
  const [language, setLanguage] = useState<LanguageCode | ''>('')

  useEffect(() => {
    if (!language && activeBrand?.defaultLanguage) {
      setLanguage(activeBrand.defaultLanguage as LanguageCode)
    }
  }, [activeBrand, language])
  const [style, setStyle] = useState<LibraryPrompt | null>(null)

  useEffect(() => {
    if (style !== null) return
    const rawId = activeBrand?.defaultImageStyleId
    if (!rawId) return
    const id = parseInt(rawId)
    if (!Number.isFinite(id)) return
    import('@/lib/prompt-library.json').then((mod) => {
      const found = (mod.default.prompts as LibraryPrompt[]).find((p) => p.id === id)
      if (found) setStyle(found)
    }).catch(() => {})
  }, [activeBrand, style])
  const [brief, setBrief] = useState('')
  const [extra, setExtra] = useState('')

  const [generating, setGenerating] = useState(false)
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const [critiqueLoading, setCritiqueLoading] = useState(false)
  const [critique, setCritique] = useState<CritiqueResult | null>(null)
  const [critiqueOpen, setCritiqueOpen] = useState(false)
  const [critiqueError, setCritiqueError] = useState('')
  const [refinedCopied, setRefinedCopied] = useState(false)

  const canProceed = [
    () => !!language,
    () => !!style,
    () => !!brief.trim(),
    () => true,
  ][step]?.()

  async function scoreAndRefine() {
    if (!output) return
    setCritiqueLoading(true)
    setCritiqueError('')
    setCritique(null)
    setCritiqueOpen(true)
    try {
      const res = await fetch('/api/studio/image/critique', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: output, brief, styleTitle: style?.title }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? `Request failed: ${res.status}`)
      setCritique(data as CritiqueResult)
    } catch (e) {
      setCritiqueError((e as Error).message)
    } finally {
      setCritiqueLoading(false)
    }
  }

  async function generate() {
    setGenerating(true)
    setOutput('')
    setError('')
    setCritique(null)
    setCritiqueOpen(false)
    setCritiqueError('')
    setStep(3)

    try {
      const res = await fetch('/api/studio/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          styleTitle: style?.title,
          stylePrompt: style?.prompt,
          styleCategory: style?.category,
          brief,
          extra,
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
      let full = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value, { stream: true })
        setOutput(full)
      }
      if (full) {
        fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'image_prompt',
            title: `Image: ${brief.slice(0, 80)}`,
            content: full,
            promptUsed: brief,
            model: 'gpt-4o',
            brandId: activeBrand?.id,
            tokensUsed: Math.ceil((brief.length + full.length) / 4),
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
    if (!output) return
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'image_prompt',
        title: `Image: ${brief.slice(0, 60)}`,
        content: output,
        promptUsed: brief,
        model: 'gpt-4o-mini',
        brandId: activeBrand?.id,
        tokensUsed: Math.ceil((brief.length + output.length) / 4),
      }),
    })
    toast.success('Saved to history')
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() {
    setStep(0)
    setLanguage('')
    setStyle(null)
    setBrief('')
    setExtra('')
    setOutput('')
    setError('')
    setCritique(null)
    setCritiqueOpen(false)
    setCritiqueError('')
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header title="Image" description="Generate an image prompt shaped by a style from the library" />
      <StepIndicator steps={STEPS} current={step} onStepClick={(i) => { if (i < step) setStep(i) }} />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">
          <div className="mb-4"><BrandBadge /></div>
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="lang" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                <StepHeading icon={Sparkles} title="Choose your content language"
                  subtitle="Your brief may be in any of these; the final image prompt will still be in English for the best Nano Banana results." />
                <LanguageSelect value={language} onChange={setLanguage} />
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="style" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6 h-[calc(100vh-260px)] flex flex-col">
                <StepHeading icon={Wand2} title="Pick a visual style"
                  subtitle="The prompt will be shaped around this template." />
                <div className="flex-1 min-h-0">
                  <StyleLibraryPicker value={style} onChange={setStyle} />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="brief" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                <StepHeading icon={Pen} title="Describe what you need"
                  subtitle="A short brief — subject, setting, key details. Write in any of your languages." />

                <div className="space-y-3">
                  <Textarea
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="e.g. A lone astronaut standing on a cliff overlooking a crashed alien ship at dusk, moody, painterly feel…"
                    rows={6}
                    className="resize-none leading-relaxed"
                  />
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Extra notes (optional)
                    </Label>
                    <Input
                      value={extra}
                      onChange={(e) => setExtra(e.target.value)}
                      placeholder="aspect ratio, camera, mood, specific details…"
                    />
                  </div>
                </div>

                {style && (
                  <div className="rounded-xl p-4 text-xs leading-relaxed"
                    style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}>
                    <p className="font-semibold mb-1" style={{ color: 'var(--fg)' }}>Style: {style.title}</p>
                    <p className="line-clamp-3">{style.description || style.prompt}</p>
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="result" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
                <StepHeading icon={ImageIcon}
                  title={generating ? 'Crafting your image prompt…' : 'Your image prompt is ready'}
                  subtitle={generating
                    ? `Styled after "${style?.title ?? ''}" for Nano Banana`
                    : `Paste this into Nano Banana 2 or Pro to generate your image.`} />

                {error && (
                  <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}>
                    {error}
                  </div>
                )}

                <Card className="overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0 px-5 py-3 border-b">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>
                        <ImageIcon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-sm font-medium">
                        Image Prompt — English ({getLanguage(language).label} brief)
                      </span>
                      {generating && output && <span className="shimmer-text text-xs">writing…</span>}
                    </div>
                    {output && !generating && (
                      <Button variant="outline" size="sm" onClick={copy}>
                        {copied
                          ? <><Check className="w-3.5 h-3.5 mr-1" /> Copied</>
                          : <><Copy className="w-3.5 h-3.5 mr-1" /> Copy</>}
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="p-5 min-h-[180px]">
                    {generating && !output ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" /> Generating…
                      </div>
                    ) : (
                      <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">
                        {output}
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

                {language && (
                  <FactCheckPanel
                    triggerCheck={!generating && !!output}
                    sourceText={[brief, extra].filter(Boolean).join('\n\n').trim()}
                    language={language as LanguageCode}
                    context="User-supplied image brief — describes the visual subject for an AI image."
                    applyLabel="Replace brief & regenerate"
                    onApplyFictional={(text) => {
                      setBrief(text)
                      setExtra('')
                      setStep(2)
                    }}
                  />
                )}

                {!generating && output && (
                  <div className="space-y-3">
                    <Button
                      onClick={scoreAndRefine}
                      disabled={critiqueLoading}
                      style={{ background: 'var(--accent-glow)', border: '1px solid var(--accent)', color: 'var(--accent)' }}
                    >
                      {critiqueLoading
                        ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Scoring…</>
                        : <><BarChart3 className="w-4 h-4 mr-2" /> Score &amp; Refine</>}
                    </Button>

                    <AnimatePresence>
                      {critiqueOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden rounded-2xl"
                          style={{ border: '1px solid var(--border)' }}
                        >
                          <Button
                            variant="ghost"
                            onClick={() => setCritiqueOpen((o) => !o)}
                            className="w-full flex items-center justify-between px-5 py-3 h-auto text-sm font-semibold rounded-none"
                            style={{ background: 'var(--card)' }}
                          >
                            <span className="flex items-center gap-2">
                              <BarChart3 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                              Prompt Quality Score
                              {critique && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                                  style={{
                                    background: critique.total >= 40 ? 'rgba(34,197,94,0.15)' : critique.total >= 25 ? 'rgba(234,179,8,0.15)' : 'rgba(239,68,68,0.15)',
                                    color: critique.total >= 40 ? 'var(--success)' : critique.total >= 25 ? '#ca8a04' : 'var(--danger)',
                                  }}>
                                  {critique.total}/50
                                </span>
                              )}
                            </span>
                            {critiqueOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                          </Button>

                          <div className="px-5 pb-5 space-y-5" style={{ background: 'var(--bg-2)' }}>
                            {critiqueLoading && (
                              <div className="flex items-center gap-2 pt-4 text-sm text-muted-foreground">
                                <Loader2 className="w-4 h-4 animate-spin" /> Analyzing prompt quality…
                              </div>
                            )}

                            {critiqueError && (
                              <div className="mt-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}>
                                {critiqueError}
                              </div>
                            )}

                            {critique && !critiqueLoading && (
                              <>
                                <div className="pt-4 space-y-3">
                                  {(
                                    [
                                      { key: 'subject', label: 'Subject clarity' },
                                      { key: 'style', label: 'Style fidelity' },
                                      { key: 'lighting', label: 'Lighting specificity' },
                                      { key: 'composition', label: 'Composition detail' },
                                      { key: 'mood', label: 'Mood coherence' },
                                    ] as const
                                  ).map(({ key, label }) => {
                                    const val = critique.scores[key]
                                    const pct = (val / 10) * 100
                                    const barColor = val >= 7 ? 'var(--success)' : val >= 4 ? '#ca8a04' : 'var(--danger)'
                                    return (
                                      <div key={key}>
                                        <div className="flex justify-between text-xs mb-1 text-muted-foreground">
                                          <span>{label}</span>
                                          <span className="font-semibold" style={{ color: barColor }}>{val}/10</span>
                                        </div>
                                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                          <div className="h-full rounded-full transition-all duration-500"
                                            style={{ width: `${pct}%`, background: barColor }} />
                                        </div>
                                      </div>
                                    )
                                  })}
                                </div>

                                {critique.weaknesses.length > 0 && (
                                  <div className="rounded-xl p-4 space-y-1.5"
                                    style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--danger)' }}>
                                      <AlertTriangle className="w-3.5 h-3.5" /> Weaknesses
                                    </p>
                                    <ul className="space-y-1">
                                      {critique.weaknesses.map((w, i) => (
                                        <li key={i} className="text-xs flex gap-1.5 text-muted-foreground">
                                          <span style={{ color: 'var(--danger)' }}>·</span>{w}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {critique.refined_prompt && (
                                  <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                                    <div className="flex items-center justify-between px-4 py-2.5 border-b"
                                      style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
                                      <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                                        style={{ color: 'var(--accent)' }}>
                                        <RefreshCw className="w-3.5 h-3.5" /> Refined prompt
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="h-7 text-[11px] px-2"
                                          onClick={() => {
                                            navigator.clipboard.writeText(critique.refined_prompt)
                                            setRefinedCopied(true)
                                            setTimeout(() => setRefinedCopied(false), 2000)
                                          }}
                                        >
                                          {refinedCopied ? <><Check className="w-3 h-3 mr-1" /> Copied</> : <><Copy className="w-3 h-3 mr-1" /> Copy</>}
                                        </Button>
                                        <Button
                                          size="sm"
                                          className="h-7 text-[11px] px-2.5"
                                          onClick={() => {
                                            setOutput(critique.refined_prompt)
                                            setCritiqueOpen(false)
                                          }}
                                          style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}
                                        >
                                          Use this
                                        </Button>
                                      </div>
                                    </div>
                                    <div className="p-4" style={{ background: 'var(--bg-2)' }}>
                                      <pre className="text-xs whitespace-pre-wrap font-sans leading-relaxed" style={{ color: 'var(--fg)' }}>
                                        {critique.refined_prompt}
                                      </pre>
                                    </div>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {!generating && output && (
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
          <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </Button>
          {step < 2 ? (
            <Button onClick={() => setStep((s) => Math.min(3, s + 1))} disabled={!canProceed}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}>
              Next <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button onClick={generate} disabled={!canProceed || generating}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}>
              <Wand2 className="w-4 h-4 mr-1.5" /> Generate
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
