'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '@/components/dashboard/Header'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  VIRAL_VIDEO_PROMPTS,
  VIRAL_PROMPT_CATEGORIES,
  type ViralVideoPrompt,
  type PromptOutput,
} from '@/lib/viral-video-prompts'
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  RotateCcw,
  Clapperboard,
  Image as ImageIcon,
  Video,
  Sparkles,
  Info,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Star,
} from 'lucide-react'

const STEPS = ['Pick Prompt', 'Customise', 'Output']

const CATEGORY_COLORS: Record<string, string> = {
  Satisfying: '#06b6d4',
  ASMR: '#8b5cf6',
  Nature: '#10b981',
  Epic: '#ef4c4a',
  Education: '#f59e0b',
  Health: '#ec4899',
  Construction: '#f48257',
  Mystery: '#6366f1',
}

export default function ViralVideoPage() {
  const [step, setStep] = useState(0)
  const [categoryFilter, setCategoryFilter] = useState<string>('All')
  const [selectedPrompt, setSelectedPrompt] = useState<ViralVideoPrompt | null>(null)
  const [vars, setVars] = useState<Record<string, string>>({})
  const [output, setOutput] = useState<PromptOutput | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedNotes, setExpandedNotes] = useState(false)

  const filtered = useMemo(() => {
    if (categoryFilter === 'All') return VIRAL_VIDEO_PROMPTS
    return VIRAL_VIDEO_PROMPTS.filter((p) => p.category === categoryFilter)
  }, [categoryFilter])

  function selectPrompt(p: ViralVideoPrompt) {
    setSelectedPrompt(p)
    const defaults: Record<string, string> = {}
    p.variables.forEach((v) => { defaults[v.id] = v.default })
    setVars(defaults)
    setStep(1)
  }

  function generate() {
    if (!selectedPrompt) return
    const result = selectedPrompt.generate(vars)
    setOutput(result)
    setStep(2)
  }

  function copyText(id: string, text: string) {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopiedId(null), 2000)
  }

  function reset() {
    setStep(0)
    setSelectedPrompt(null)
    setVars({})
    setOutput(null)
    setCategoryFilter('All')
  }

  const accentColor = selectedPrompt
    ? (CATEGORY_COLORS[selectedPrompt.category] ?? '#ef4c4a')
    : '#ef4c4a'

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header
        title="Viral Video"
        description="Generate Veo 3 prompts from proven viral video templates with customisable variables"
      />
      <StepIndicator
        steps={STEPS}
        current={step}
        onStepClick={(i) => { if (i < step) setStep(i) }}
      />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">
          <AnimatePresence mode="wait">

            {/* ── Step 0: Prompt Gallery ─────────────────────────────── */}
            {step === 0 && (
              <motion.div key="gallery"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(239,76,74,0.12)', color: '#ef4c4a' }}>
                    <Clapperboard className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Choose a viral video template</h2>
                    <p className="text-sm mt-0.5 text-muted-foreground">
                      15 proven Veo 3 formats. Pick one to customise.
                    </p>
                  </div>
                </div>

                {/* Category filters */}
                <div className="flex flex-wrap gap-2">
                  {VIRAL_PROMPT_CATEGORIES.map((cat) => {
                    const active = categoryFilter === cat
                    const color = cat === 'All' ? '#ef4c4a' : (CATEGORY_COLORS[cat] ?? '#ef4c4a')
                    return (
                      <button
                        key={cat}
                        onClick={() => setCategoryFilter(cat)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                        style={{
                          background: active ? `${color}22` : 'var(--card)',
                          border: `1px solid ${active ? color : 'var(--border)'}`,
                          color: active ? color : 'var(--fg-muted)',
                        }}
                      >
                        {cat}
                      </button>
                    )
                  })}
                </div>

                {/* Prompt cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.map((p) => {
                    const color = CATEGORY_COLORS[p.category] ?? '#ef4c4a'
                    const hasImages = p.imageRequirements.length > 0
                    return (
                      <motion.button
                        key={p.id}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => selectPrompt(p)}
                        className="text-left rounded-2xl p-5 transition-all relative overflow-hidden group"
                        style={{
                          background: 'var(--card)',
                          border: '1px solid var(--border)',
                        }}
                        onMouseEnter={(e) => {
                          ;(e.currentTarget as HTMLElement).style.borderColor = color
                        }}
                        onMouseLeave={(e) => {
                          ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
                        }}
                      >
                        {/* Glow */}
                        <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full opacity-0 group-hover:opacity-30 blur-2xl transition-opacity"
                          style={{ background: color }} />

                        <div className="flex items-start justify-between mb-3 relative z-10">
                          <span className="text-2xl">{p.emoji}</span>
                          <div className="flex flex-col items-end gap-1">
                            <span
                              className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider"
                              style={{ background: `${color}20`, color }}
                            >
                              {p.category}
                            </span>
                            {hasImages && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1"
                                style={{ background: 'rgba(251,191,36,0.15)', color: '#f59e0b' }}>
                                <ImageIcon className="w-2.5 h-2.5" />
                                Needs images
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="text-sm font-semibold mb-1 relative z-10" style={{ color: 'var(--fg)' }}>
                          {p.title}
                        </h3>
                        <p className="text-xs leading-relaxed mb-3 relative z-10" style={{ color: 'var(--fg-muted)' }}>
                          {p.description}
                        </p>

                        <div className="flex items-center justify-between relative z-10">
                          <span className="text-[10px]" style={{ color: 'var(--fg-subtle)' }}>
                            {p.duration} · {p.platform}
                          </span>
                          <span className="text-xs font-medium flex items-center gap-1 transition-transform group-hover:translate-x-1"
                            style={{ color }}>
                            Select <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>
            )}

            {/* ── Step 1: Customise ──────────────────────────────────── */}
            {step === 1 && selectedPrompt && (
              <motion.div key="customise"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-8">

                <div className="flex items-start gap-3">
                  <div className="text-3xl">{selectedPrompt.emoji}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-semibold">{selectedPrompt.title}</h2>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider"
                        style={{ background: `${accentColor}20`, color: accentColor }}>
                        {selectedPrompt.category}
                      </span>
                    </div>
                    <p className="text-sm mt-0.5 text-muted-foreground">{selectedPrompt.description}</p>
                  </div>
                </div>

                {/* Variables */}
                <div className="space-y-5">
                  <h3 className="text-sm font-semibold uppercase tracking-widest" style={{ color: 'var(--fg-subtle)' }}>
                    Customise Variables
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedPrompt.variables.map((variable) => (
                      <div key={variable.id} className="space-y-1.5">
                        <label className="text-sm font-medium" style={{ color: 'var(--fg)' }}>
                          {variable.label}
                        </label>
                        {variable.helpText && (
                          <p className="text-xs" style={{ color: 'var(--fg-subtle)' }}>{variable.helpText}</p>
                        )}
                        {variable.type === 'select' && variable.options ? (
                          <div className="flex flex-wrap gap-2">
                            {variable.options.map((opt) => {
                              const active = vars[variable.id] === opt
                              return (
                                <button
                                  key={opt}
                                  onClick={() => setVars((prev) => ({ ...prev, [variable.id]: opt }))}
                                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                                  style={{
                                    background: active ? `${accentColor}20` : 'var(--card)',
                                    border: `1px solid ${active ? accentColor : 'var(--border)'}`,
                                    color: active ? accentColor : 'var(--fg-muted)',
                                  }}
                                >
                                  {opt}
                                </button>
                              )
                            })}
                          </div>
                        ) : variable.type === 'textarea' ? (
                          <Textarea
                            value={vars[variable.id] ?? variable.default}
                            onChange={(e) => setVars((prev) => ({ ...prev, [variable.id]: e.target.value }))}
                            placeholder={variable.placeholder}
                            rows={3}
                            className="resize-none text-sm"
                          />
                        ) : (
                          <Input
                            value={vars[variable.id] ?? variable.default}
                            onChange={(e) => setVars((prev) => ({ ...prev, [variable.id]: e.target.value }))}
                            placeholder={variable.placeholder ?? variable.default}
                            className="text-sm"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Image Requirements */}
                {selectedPrompt.imageRequirements.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" style={{ color: '#f59e0b' }} />
                      <h3 className="text-sm font-semibold uppercase tracking-widest" style={{ color: 'var(--fg-subtle)' }}>
                        Image Requirements
                      </h3>
                    </div>
                    <div className="p-3 rounded-xl text-xs flex items-start gap-2"
                      style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', color: '#f59e0b' }}>
                      <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>This template requires you to generate images first using the prompts in Step 3, then upload them as references when creating your video in Veo 3.</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedPrompt.imageRequirements.map((req) => {
                        const usedForColor = req.usedFor === 'starting-frame' ? '#10b981'
                          : req.usedFor === 'ending-frame' ? '#6366f1'
                          : req.usedFor === 'character-sheet' ? '#ec4899'
                          : '#06b6d4'
                        const usedForLabel = req.usedFor === 'starting-frame' ? 'Starting frame'
                          : req.usedFor === 'ending-frame' ? 'Ending frame'
                          : req.usedFor === 'character-sheet' ? 'Character sheet'
                          : 'Reference'
                        return (
                          <div key={req.id}
                            className="rounded-xl p-4 space-y-2"
                            style={{ background: 'var(--card)', border: `1px solid ${req.required ? `${usedForColor}40` : 'var(--border)'}` }}>
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{req.label}</span>
                              <div className="flex items-center gap-1.5">
                                {req.required && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                                    style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>Required</span>
                                )}
                                <span className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                                  style={{ background: `${usedForColor}20`, color: usedForColor }}>
                                  {usedForLabel}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>{req.description}</p>
                            {req.referencedIn.length > 0 && (
                              <p className="text-[10px]" style={{ color: 'var(--fg-subtle)' }}>
                                Used in: {req.referencedIn.join(', ')}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Preview of variable substitutions */}
                <div className="p-4 rounded-xl space-y-2"
                  style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}>
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--fg-subtle)' }}>
                    Current values
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPrompt.variables.map((variable) => (
                      <div key={variable.id}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
                        style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                        <span style={{ color: 'var(--fg-subtle)' }}>{variable.label}:</span>
                        <span className="font-medium" style={{ color: 'var(--fg)' }}>{vars[variable.id] || variable.default}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Output ─────────────────────────────────────── */}
            {step === 2 && output && selectedPrompt && (
              <motion.div key="output"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="space-y-6">

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${accentColor}18`, color: accentColor }}>
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Your prompts are ready</h2>
                    <p className="text-sm mt-0.5 text-muted-foreground">
                      {selectedPrompt.title} · {selectedPrompt.duration}
                    </p>
                  </div>
                </div>

                {/* ChatGPT System Prompt — PRIMARY OUTPUT */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4" style={{ color: '#f59e0b' }} />
                      <h3 className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                        Paste into ChatGPT / Claude
                      </h3>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs px-2"
                      onClick={() => copyText('chatPrompt', output.chatPrompt)}
                    >
                      {copiedId === 'chatPrompt'
                        ? <><Check className="w-3 h-3 mr-1" /> Copied</>
                        : <><Copy className="w-3 h-3 mr-1" /> Copy all</>}
                    </Button>
                  </div>
                  <div className="rounded-xl p-4 text-xs leading-relaxed whitespace-pre-wrap font-mono max-h-72 overflow-y-auto"
                    style={{
                      background: 'var(--bg-2)',
                      border: `1px solid ${accentColor}40`,
                      color: 'var(--fg-muted)',
                    }}>
                    {output.chatPrompt}
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--fg-subtle)' }}>
                    Your choices are pre-filled into this prompt. Copy and paste it into ChatGPT or Claude to generate your full Veo 3 prompt set.
                  </p>
                </div>

                {/* Notes / Workflow guide */}
                {output.notes.length > 0 && (
                  <div className="rounded-xl overflow-hidden"
                    style={{ border: '1px solid rgba(251,191,36,0.25)', background: 'rgba(251,191,36,0.06)' }}>
                    <button
                      className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium"
                      style={{ color: '#f59e0b' }}
                      onClick={() => setExpandedNotes((p) => !p)}
                    >
                      <div className="flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        Workflow guide ({output.notes.length} tips)
                      </div>
                      {expandedNotes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <AnimatePresence>
                      {expandedNotes && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 space-y-2">
                            {output.notes.map((note, i) => (
                              <div key={i} className="flex items-start gap-2">
                                <span className="text-[10px] font-bold mt-0.5 shrink-0" style={{ color: '#f59e0b' }}>
                                  {i + 1}.
                                </span>
                                <p className="text-xs leading-relaxed" style={{ color: 'var(--fg-muted)' }}>{note}</p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Image Prompts */}
                {output.imagePrompts.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" style={{ color: '#06b6d4' }} />
                      <h3 className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                        Direct Image Prompts
                      </h3>
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                        {output.imagePrompts.length} prompt{output.imagePrompts.length !== 1 ? 's' : ''}
                      </Badge>
                      <p className="text-xs ml-1" style={{ color: 'var(--fg-subtle)' }}>
                        Generate these in Nano Banana first
                      </p>
                    </div>
                    <div className="space-y-3">
                      {output.imagePrompts.map((ip, i) => {
                        const cid = `img-${i}`
                        return (
                          <Card key={i} className="bg-muted/20">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0 px-4 py-3 border-b">
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold"
                                  style={{ background: 'rgba(6,182,212,0.15)', color: '#06b6d4' }}>
                                  {i + 1}
                                </div>
                                <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>{ip.label}</span>
                              </div>
                              <Button variant="outline" size="sm" className="h-7 text-xs px-2" onClick={() => copyText(cid, ip.prompt)}>
                                {copiedId === cid
                                  ? <><Check className="w-3 h-3 mr-1" /> Copied</>
                                  : <><Copy className="w-3 h-3 mr-1" /> Copy</>}
                              </Button>
                            </CardHeader>
                            <CardContent className="pt-3 px-4 pb-4">
                              <p className="text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>{ip.prompt}</p>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Video Prompts */}
                {output.videoPrompts.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Video className="w-4 h-4" style={{ color: accentColor }} />
                      <h3 className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                        Video Prompts
                      </h3>
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                        {output.videoPrompts.length} prompt{output.videoPrompts.length !== 1 ? 's' : ''}
                      </Badge>
                      <p className="text-xs ml-1" style={{ color: 'var(--fg-subtle)' }}>
                        Paste into Veo 3 / Kling AI / Seedance
                      </p>
                    </div>
                    <div className="space-y-3">
                      {output.videoPrompts.map((vp, i) => {
                        const cid = `vid-${i}`
                        return (
                          <Card key={i} className="bg-muted/20">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0 px-4 py-3 border-b">
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold"
                                  style={{ background: `${accentColor}20`, color: accentColor }}>
                                  {i + 1}
                                </div>
                                <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>{vp.label}</span>
                              </div>
                              <Button variant="outline" size="sm" className="h-7 text-xs px-2" onClick={() => copyText(cid, vp.prompt)}>
                                {copiedId === cid
                                  ? <><Check className="w-3 h-3 mr-1" /> Copied</>
                                  : <><Copy className="w-3 h-3 mr-1" /> Copy</>}
                              </Button>
                            </CardHeader>
                            <CardContent className="pt-3 px-4 pb-4">
                              <p className="text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>{vp.prompt}</p>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Copy all */}
                <div className="flex gap-2 pt-2 pb-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      const all = [
                        output.imagePrompts.length ? '=== IMAGE PROMPTS ===' : '',
                        ...output.imagePrompts.map((p) => `${p.label}\n\n${p.prompt}`),
                        output.videoPrompts.length ? '=== VIDEO PROMPTS ===' : '',
                        ...output.videoPrompts.map((p) => `${p.label}\n\n${p.prompt}`),
                        output.notes.length ? '=== NOTES ===' : '',
                        ...output.notes.map((n, i) => `${i + 1}. ${n}`),
                      ].filter(Boolean).join('\n\n')
                      copyText('all', all)
                    }}
                  >
                    {copiedId === 'all'
                      ? <><Check className="w-4 h-4 mr-2" /> Copied all</>
                      : <><Copy className="w-4 h-4 mr-2" /> Copy all prompts</>}
                  </Button>
                  <Button variant="outline" onClick={reset}>
                    <RotateCcw className="w-4 h-4 mr-2" /> Start over
                  </Button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* Bottom nav bar */}
      {step > 0 && step < 2 && (
        <div className="px-8 py-4 border-t shrink-0 flex items-center justify-between"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </Button>

          {step === 1 && (
            <Button
              onClick={generate}
              style={{ background: `linear-gradient(135deg, ${accentColor} 0%, #ec4899 100%)` }}
            >
              <Sparkles className="w-4 h-4 mr-1.5" /> Generate Prompts
            </Button>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="px-8 py-4 border-t shrink-0 flex items-center"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
          <Button
            variant="outline"
            onClick={() => setStep(1)}
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to customise
          </Button>
        </div>
      )}
    </div>
  )
}
