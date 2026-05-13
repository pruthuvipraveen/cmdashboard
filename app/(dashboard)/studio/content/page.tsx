'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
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
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import {
  ArrowLeft, ArrowRight, Loader2, Copy, Check, Save, Wand2, FileText,
  Image as ImageIcon, BookOpen, Sparkles, RotateCcw, Database, Pen, Share2,
} from 'lucide-react'

type Sample = {
  id: number
  title: string
  content: string
  genre: string | null
  tags: string | null
}

type StreamEvent =
  | { type: 'content'; chunk: string }
  | { type: 'content_done' }
  | { type: 'image'; chunk: string }
  | { type: 'image_done' }
  | { type: 'error'; message: string }

const STEPS = ['Language', 'Style', 'Story', 'Results']

export default function ContentStudioPage() {
  const router = useRouter()
  const { activeBrand } = useBrand()
  const [step, setStep] = useState(0)
  const [language, setLanguage] = useState<LanguageCode | ''>('')

  useEffect(() => {
    if (!language && activeBrand?.defaultLanguage) {
      setLanguage(activeBrand.defaultLanguage as LanguageCode)
    }
  }, [activeBrand, language])
  const [style, setStyle] = useState<LibraryPrompt | null>(null)

  const [storyMode, setStoryMode] = useState<'paste' | 'library'>('paste')
  const [storyTitle, setStoryTitle] = useState('')
  const [storyText, setStoryText] = useState('')
  const [samples, setSamples] = useState<Sample[]>([])
  const [sampleSearch, setSampleSearch] = useState('')
  const [selectedSample, setSelectedSample] = useState<Sample | null>(null)
  const [samplesLoading, setSamplesLoading] = useState(false)

  const [generating, setGenerating] = useState(false)
  const [rewritten, setRewritten] = useState('')
  const [imagePrompt, setImagePrompt] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const [fbQueuing, setFbQueuing] = useState(false)

  useEffect(() => {
    if (step !== 2 || storyMode !== 'library') return
    setSamplesLoading(true)
    const qs = sampleSearch ? `?search=${encodeURIComponent(sampleSearch)}` : ''
    fetch(`/api/samples${qs}`)
      .then((r) => r.json())
      .then((d) => setSamples(d.samples ?? []))
      .finally(() => setSamplesLoading(false))
  }, [step, storyMode, sampleSearch])

  const canProceed = [
    () => !!language,
    () => !!style,
    () => (storyMode === 'paste' ? !!storyText.trim() : !!selectedSample),
    () => true,
  ][step]?.()

  function resolvedStory(): { title: string; content: string } {
    if (storyMode === 'library' && selectedSample) {
      return { title: selectedSample.title, content: selectedSample.content }
    }
    return { title: storyTitle.trim() || 'Untitled', content: storyText }
  }

  async function generate() {
    setGenerating(true)
    setRewritten('')
    setImagePrompt('')
    setError('')
    setStep(3)

    const story = resolvedStory()

    try {
      const res = await fetch('/api/studio/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          styleTitle: style?.title,
          stylePrompt: style?.prompt,
          styleCategory: style?.category,
          storyTitle: story.title,
          storyContent: story.content,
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
      let localRewritten = ''
      let localImagePrompt = ''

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
            if (evt.type === 'content') { setRewritten((r) => r + evt.chunk); localRewritten += evt.chunk }
            else if (evt.type === 'image') { setImagePrompt((p) => p + evt.chunk); localImagePrompt += evt.chunk }
            else if (evt.type === 'error') throw new Error(evt.message)
          } catch (err) {
            if (err instanceof SyntaxError) continue
            throw err
          }
        }
      }
      if (localRewritten || localImagePrompt) {
        fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'content_rewrite',
            title: `${story.title.slice(0, 80)} (${getLanguage(language).label})`,
            content: `--- REWRITTEN CONTENT ---\n\n${localRewritten}\n\n--- IMAGE PROMPT ---\n\n${localImagePrompt}`,
            promptUsed: story.content.slice(0, 500),
            model: 'deepseek-chat + gpt-4o',
            brandId: activeBrand?.id,
            tokensUsed: Math.ceil((story.content.length + localRewritten.length + localImagePrompt.length) / 4),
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
    if (!rewritten || !imagePrompt) return
    const story = resolvedStory()
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'content_rewrite',
        title: `${story.title} (${getLanguage(language).label})`,
        content: `--- REWRITTEN CONTENT ---\n\n${rewritten}\n\n--- IMAGE PROMPT ---\n\n${imagePrompt}`,
        promptUsed: story.content.slice(0, 500),
        model: 'deepseek-chat + gpt-4o-mini',
        brandId: activeBrand?.id,
        tokensUsed: Math.ceil((story.content.length + rewritten.length + imagePrompt.length) / 4),
      }),
    })
    toast.success('Saved to history')
  }

  async function addToFbQueue() {
    if (!rewritten || !imagePrompt) return
    setFbQueuing(true)
    try {
      const story = resolvedStory()
      const res = await fetch('/api/export/facebook-queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: story.title, content: rewritten, imagePrompt }),
      })
      if (!res.ok) throw new Error('Failed')
      toast.success('Added to Facebook queue', {
        action: { label: 'View queue', onClick: () => router.push('/studio/queue') },
      })
    } catch {
      toast.error('Failed to add to queue')
    } finally {
      setFbQueuing(false)
    }
  }

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  function reset() {
    setStep(0)
    setLanguage('')
    setStyle(null)
    setStoryTitle('')
    setStoryText('')
    setSelectedSample(null)
    setRewritten('')
    setImagePrompt('')
    setError('')
    setStoryMode('paste')
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header title="Image + Content" description="Rewrite a story in your target language and get a matching image prompt" />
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
                  title="Choose your target language"
                  subtitle="Content will be rewritten in the language you select. Image prompts stay in English for best model compatibility."
                />
                <LanguageSelect value={language} onChange={setLanguage} />
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="style"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6 h-[calc(100vh-260px)] flex flex-col">
                <StepHeading
                  icon={Wand2}
                  title="Pick a visual style"
                  subtitle="The image prompt will be shaped around this style template."
                />
                <div className="flex-1 min-h-0">
                  <StyleLibraryPicker value={style} onChange={setStyle} />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="story"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={FileText}
                  title="Add your story"
                  subtitle="Paste your own text or pick one from the sample library."
                />

                <div className="flex gap-2 p-1 rounded-xl w-fit" style={{ background: 'var(--bg-2)' }}>
                  {(['paste', 'library'] as const).map((mode) => (
                    <Button key={mode} variant="ghost" onClick={() => setStoryMode(mode)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold h-auto"
                      style={{
                        background: storyMode === mode ? 'var(--card)' : 'transparent',
                        color: storyMode === mode ? 'var(--accent)' : 'var(--fg-muted)',
                      }}>
                      {mode === 'paste' ? <Pen className="w-3.5 h-3.5" /> : <Database className="w-3.5 h-3.5" />}
                      {mode === 'paste' ? 'Paste story' : 'Pick from library'}
                    </Button>
                  ))}
                </div>

                {storyMode === 'paste' ? (
                  <div className="space-y-3">
                    <Input
                      value={storyTitle}
                      onChange={(e) => setStoryTitle(e.target.value)}
                      placeholder="Optional title"
                    />
                    <Textarea
                      value={storyText}
                      onChange={(e) => setStoryText(e.target.value)}
                      placeholder="Paste the story or content you want rewritten…"
                      rows={14}
                      className="resize-none leading-relaxed"
                    />
                    <p className="text-xs text-muted-foreground">
                      {storyText.trim().split(/\s+/).filter(Boolean).length} words
                    </p>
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
                        No samples found. Add some via <span style={{ color: 'var(--primary)' }}>Library → Sample Content</span>.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {samples.map((s) => {
                          const selected = selectedSample?.id === s.id
                          return (
                            <Card
                              key={s.id}
                              className={cn(
                                'cursor-pointer text-left transition-all relative',
                                selected && 'border-primary'
                              )}
                              style={{ background: selected ? 'var(--primary-glow)' : undefined }}
                              onClick={() => setSelectedSample(selected ? null : s)}
                            >
                              {selected && (
                                <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                                  style={{ background: 'var(--primary)' }}>
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              )}
                              <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  {s.genre && <span className="text-[10px] px-1.5 py-0.5 rounded-full"
                                    style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}>{s.genre}</span>}
                                </div>
                                <h3 className="text-sm font-semibold mb-2">{s.title}</h3>
                                <p className="text-xs leading-relaxed line-clamp-3 text-muted-foreground">
                                  {s.content.slice(0, 200)}…
                                </p>
                              </CardContent>
                            </Card>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="results"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">
                <StepHeading
                  icon={Sparkles}
                  title={generating ? 'Generating…' : 'Your content is ready'}
                  subtitle={generating ? 'Rewriting story and crafting image prompt.' : `Rewritten in ${getLanguage(language).label}, image prompt in English.`}
                />

                {error && (
                  <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}>
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5">
                  <OutputCard
                    icon={BookOpen}
                    title={`Rewritten Content — ${getLanguage(language).label}`}
                    accent="var(--primary)"
                    glow="var(--primary-glow)"
                    content={rewritten}
                    loading={generating && !rewritten}
                    streaming={generating && !!rewritten}
                    copyKey="content"
                    copied={copied}
                    onCopy={(t) => copy(t, 'content')}
                  />

                  <OutputCard
                    icon={ImageIcon}
                    title="Image Prompt — English"
                    accent="var(--accent)"
                    glow="var(--accent-glow)"
                    content={imagePrompt}
                    loading={generating && !rewritten}
                    streaming={generating && !!imagePrompt}
                    copyKey="image"
                    copied={copied}
                    onCopy={(t) => copy(t, 'image')}
                  />
                </div>

                {language && (
                  <FactCheckPanel
                    triggerCheck={!generating && !!rewritten && !!imagePrompt}
                    sourceText={rewritten}
                    language={language as LanguageCode}
                    context={`Rewritten story in ${getLanguage(language).label}.`}
                    applyLabel="Replace rewritten content"
                    onApplyFictional={(text) => setRewritten(text)}
                  />
                )}

                {!generating && rewritten && imagePrompt && (
                  <div className="flex gap-2 pt-2 flex-wrap">
                    <Button variant="outline" onClick={saveHistory}>
                      <Save className="w-4 h-4 mr-2" /> Save to history
                    </Button>
                    <Button onClick={addToFbQueue} disabled={fbQueuing}
                      style={{ background: 'var(--primary-glow)', border: '1px solid rgba(239,76,74,0.3)', color: 'var(--primary-hover)' }}>
                      {fbQueuing
                        ? <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        : <Share2 className="w-4 h-4 mr-2" />}
                      {fbQueuing ? 'Adding…' : 'Add to FB Queue'}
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
            disabled={step === 0}>
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </Button>

          {step < 2 ? (
            <Button
              onClick={() => setStep((s) => Math.min(3, s + 1))}
              disabled={!canProceed}
              style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)' }}>
              Next <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button
              onClick={generate}
              disabled={!canProceed || generating}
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

function OutputCard({
  icon: Icon,
  title,
  accent,
  glow,
  content,
  loading,
  streaming,
  copyKey,
  copied,
  onCopy,
}: {
  icon: React.ElementType
  title: string
  accent: string
  glow: string
  content: string
  loading: boolean
  streaming: boolean
  copyKey: string
  copied: string | null
  onCopy: (text: string) => void
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0 px-5 py-3 border-b">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: glow, color: accent }}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-medium">{title}</span>
          {streaming && <span className="shimmer-text text-xs">writing…</span>}
        </div>
        {content && !loading && (
          <Button variant="outline" size="sm" onClick={() => onCopy(content)}>
            {copied === copyKey
              ? <><Check className="w-3.5 h-3.5 mr-1" /> Copied</>
              : <><Copy className="w-3.5 h-3.5 mr-1" /> Copy</>}
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-5 min-h-[140px]">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Generating…
          </div>
        ) : (
          <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">
            {content}
            {streaming && (
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="inline-block w-0.5 h-4 ml-0.5 align-middle"
                style={{ background: accent }}
              />
            )}
          </pre>
        )}
      </CardContent>
    </Card>
  )
}
