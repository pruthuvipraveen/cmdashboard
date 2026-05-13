'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '@/components/dashboard/Header'
import { Image, Wand2, Copy, Check, Save, Trash2, Loader2, Sparkles, BookOpen, Search, X, Star } from 'lucide-react'
import libraryData from '@/lib/prompt-library.json'

const STYLES = [
  'Photorealistic', 'Oil Painting', 'Watercolor', 'Digital Art', 'Anime',
  'Cinematic', 'Concept Art', 'Illustration', 'Sketch', 'Minimalist',
  '3D Render', 'Fantasy Art', 'Dark Fantasy', 'Surrealism', 'Pop Art',
]

const ASPECT_RATIOS = [
  { label: '1:1 Square', value: '1:1' },
  { label: '16:9 Landscape', value: '16:9' },
  { label: '9:16 Portrait', value: '9:16' },
  { label: '4:3 Standard', value: '4:3' },
  { label: '3:2 Photo', value: '3:2' },
]

const LIGHTING = ['Golden Hour', 'Dramatic', 'Soft Diffused', 'Neon', 'Natural', 'Studio', 'Backlit']
const CAMERAS = ['Wide Angle', 'Macro', 'Telephoto', 'Fisheye', 'Aerial', 'Close-up']

type Prompt = {
  id: number
  title: string
  category: string
  description: string
  prompt: string
  languages: string[]
  featured: boolean
  raycast: boolean
  previewUrl: string | null
}

const ALL_CATEGORIES = ['All', ...Array.from(new Set(libraryData.prompts.map((p) => p.category)))]

export default function ImagePromptsPage() {
  const [subject, setSubject] = useState('')
  const [style, setStyle] = useState('')
  const [lighting, setLighting] = useState('')
  const [camera, setCamera] = useState('')
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [extraDetails, setExtraDetails] = useState('')
  const [model] = useState('gpt-4o-mini')
  const [provider, setProvider] = useState<'openai' | 'ollama'>('openai')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [prompts, setPrompts] = useState<string[]>([])
  const [count, setCount] = useState(3)
  const [view, setView] = useState<'generate' | 'library'>('generate')
  const [librarySearch, setLibrarySearch] = useState('')
  const [libraryCategory, setLibraryCategory] = useState('All')

  const filteredLibrary = useMemo(() => {
    const q = librarySearch.toLowerCase()
    return (libraryData.prompts as Prompt[]).filter((p) => {
      const matchCat = libraryCategory === 'All' || p.category === libraryCategory
      const matchQ = !q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.prompt.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [librarySearch, libraryCategory])

  async function generate() {
    if (!subject.trim()) return
    setLoading(true)
    setError('')
    setOutput('')
    setPrompts([])

    try {
      const res = await fetch('/api/generate/image-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, style, lighting, camera, aspectRatio, extraDetails, model, provider, count }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Generation failed')
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No stream')
      const decoder = new TextDecoder()
      let full = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value)
        setOutput(full)
      }

      const parsed = full
        .split(/\n(?=\d+\.)/)
        .map((s) => s.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean)
      setPrompts(parsed)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  function useLibraryPrompt(p: Prompt) {
    setSubject(p.prompt)
    setView('generate')
  }

  async function saveAll() {
    if (!prompts.length) return
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'image_prompt',
        title: `Image prompts: ${subject.slice(0, 50)}`,
        content: prompts.join('\n\n'),
        promptUsed: subject,
        model,
      }),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header title="Image Prompt Generator" description="Create stunning DALL-E & Midjourney prompts" />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div
          className="w-80 shrink-0 flex flex-col overflow-y-auto p-5 gap-4 border-r"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
        >
          {/* Library toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl" style={{ background: 'var(--bg)' }}>
            {(['generate', 'library'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className="py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                style={{
                  background: view === v ? 'var(--card)' : 'transparent',
                  color: view === v ? 'var(--accent)' : 'var(--fg-muted)',
                  boxShadow: view === v ? '0 1px 4px rgba(0,0,0,0.15)' : 'none',
                }}
              >
                {v === 'generate' ? <Wand2 className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
                {v === 'generate' ? 'Generate' : 'Library'}
              </button>
            ))}
          </div>

          {view === 'generate' ? (
            <>
              <Textarea
                label="Subject / Scene"
                value={subject}
                onChange={setSubject}
                placeholder="A cyberpunk city at night with neon reflections on rain-slicked streets…"
              />

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                  Art Style
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {STYLES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setStyle(style === s ? '' : s)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: style === s ? 'var(--accent-glow)' : 'var(--bg)',
                        border: `1px solid ${style === s ? 'rgba(244,130,87,0.4)' : 'var(--border)'}`,
                        color: style === s ? 'var(--accent)' : 'var(--fg-muted)',
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <SimpleSelect label="Lighting" value={lighting} onChange={setLighting}
                options={[{ label: 'Any lighting', value: '' }, ...LIGHTING.map((l) => ({ label: l, value: l }))]} />
              <SimpleSelect label="Camera / Perspective" value={camera} onChange={setCamera}
                options={[{ label: 'Any', value: '' }, ...CAMERAS.map((c) => ({ label: c, value: c }))]} />
              <SimpleSelect label="Aspect Ratio" value={aspectRatio} onChange={setAspectRatio}
                options={ASPECT_RATIOS} />

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                  Prompts to generate
                </label>
                <div className="flex gap-2">
                  {[1, 3, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setCount(n)}
                      className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: count === n ? 'var(--primary-glow)' : 'var(--bg)',
                        border: `1px solid ${count === n ? 'rgba(239,76,74,0.4)' : 'var(--border)'}`,
                        color: count === n ? 'var(--primary-hover)' : 'var(--fg-muted)',
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <Textarea
                label="Extra Details (optional)"
                value={extraDetails}
                onChange={setExtraDetails}
                placeholder="8K, ultra detailed, trending on ArtStation…"
                rows={2}
              />

              <div className="grid grid-cols-2 gap-2">
                {(['openai', 'ollama'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setProvider(p)}
                    className="py-2 rounded-lg text-xs font-medium transition-all capitalize"
                    style={{
                      background: provider === p ? 'var(--primary-glow)' : 'var(--bg)',
                      border: `1px solid ${provider === p ? 'rgba(239,76,74,0.4)' : 'var(--border)'}`,
                      color: provider === p ? 'var(--primary-hover)' : 'var(--fg-muted)',
                    }}
                  >
                    {p === 'openai' ? 'OpenAI' : 'Ollama'}
                  </button>
                ))}
              </div>

              <button
                onClick={generate}
                disabled={!subject.trim() || loading}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-40"
                style={{
                  background: 'linear-gradient(135deg, var(--accent) 0%, var(--primary) 100%)',
                  boxShadow: '0 4px 20px var(--accent-glow)',
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Generating…
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Wand2 className="w-4 h-4" /> Generate Prompts
                  </span>
                )}
              </button>
            </>
          ) : (
            /* Library filter sidebar */
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--fg-muted)' }} />
                <input
                  type="text"
                  placeholder="Search prompts…"
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  className="w-full pl-8 pr-8 py-2.5 rounded-xl text-sm transition-all"
                  style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
                />
                {librarySearch && (
                  <button
                    onClick={() => setLibrarySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--fg-muted)' }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                  Category
                </label>
                <div className="flex flex-col gap-1">
                  {ALL_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setLibraryCategory(cat)}
                      className="text-left px-3 py-2 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: libraryCategory === cat ? 'var(--accent-glow)' : 'transparent',
                        color: libraryCategory === cat ? 'var(--accent)' : 'var(--fg-muted)',
                      }}
                    >
                      {cat}
                      <span className="float-right opacity-50">
                        {cat === 'All'
                          ? libraryData.prompts.length
                          : libraryData.prompts.filter((p) => p.category === cat).length}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--bg)' }}>
          {view === 'generate' ? (
            <>
              <div
                className="flex items-center justify-between px-6 py-3 border-b shrink-0"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex items-center gap-2">
                  <Image className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>
                    Generated Prompts
                  </span>
                  {loading && <span className="shimmer-text text-xs">Generating…</span>}
                </div>
                <div className="flex gap-2">
                  <ActionBtn onClick={saveAll} disabled={!prompts.length || saved}>
                    {saved ? <Check className="w-4 h-4" style={{ color: 'var(--success)' }} /> : <Save className="w-4 h-4" />}
                  </ActionBtn>
                  <ActionBtn onClick={() => { setOutput(''); setPrompts([]) }} disabled={!output}>
                    <Trash2 className="w-4 h-4" />
                  </ActionBtn>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {error && (
                  <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}>
                    {error}
                  </div>
                )}

                {!output && !loading ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <p className="text-base font-medium mb-1" style={{ color: 'var(--fg)' }}>Ready to generate</p>
                    <p className="text-sm max-w-xs mb-6" style={{ color: 'var(--fg-muted)' }}>
                      Describe your image subject and click Generate, or browse the community library
                    </p>
                    <button
                      onClick={() => setView('library')}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
                      style={{ background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}
                    >
                      <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                      Browse prompt library
                    </button>
                  </div>
                ) : prompts.length > 0 ? (
                  <div className="space-y-4">
                    {prompts.map((p, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="rounded-2xl p-5 card-glow group relative"
                        style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 mb-3">
                            <span
                              className="text-xs font-semibold px-2 py-0.5 rounded-full"
                              style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}
                            >
                              Prompt {i + 1}
                            </span>
                          </div>
                          <button
                            onClick={() => copyText(p, `gen-${i}`)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all"
                            style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}
                          >
                            {copied === `gen-${i}` ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <p className="text-sm leading-relaxed" style={{ color: 'var(--fg)' }}>{p}</p>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed" style={{ color: 'var(--fg)' }}>
                    {output}
                    {loading && (
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ repeat: Infinity, duration: 0.8 }}
                        className="inline-block w-0.5 h-4 ml-0.5 align-middle"
                        style={{ background: 'var(--accent)' }}
                      />
                    )}
                  </pre>
                )}
              </div>
            </>
          ) : (
            /* Library view */
            <>
              <div
                className="flex items-center justify-between px-6 py-3 border-b shrink-0"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>
                    Prompt Library
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}>
                    {filteredLibrary.length} prompts
                  </span>
                </div>
                <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
                  Click "Use Prompt" to load into generator
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {filteredLibrary.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <Search className="w-10 h-10 mb-3" style={{ color: 'var(--fg-muted)', opacity: 0.4 }} />
                    <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>No prompts match your search</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <AnimatePresence>
                      {filteredLibrary.map((p, i) => (
                        <motion.div
                          key={p.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: Math.min(i * 0.04, 0.3) }}
                          className="rounded-2xl p-4 flex flex-col gap-3 group"
                          style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                {p.featured && (
                                  <span className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full font-medium"
                                    style={{ background: 'rgba(234,179,8,0.15)', color: '#ca8a04' }}>
                                    <Star className="w-2.5 h-2.5" /> Featured
                                  </span>
                                )}
                                <span className="text-xs px-1.5 py-0.5 rounded-full"
                                  style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}>
                                  {p.category}
                                </span>
                                {p.languages.map((l) => (
                                  <span key={l} className="text-xs px-1.5 py-0.5 rounded-full uppercase"
                                    style={{ background: 'var(--primary-glow)', color: 'var(--primary-hover)' }}>
                                    {l}
                                  </span>
                                ))}
                              </div>
                              <h3 className="text-sm font-semibold leading-snug" style={{ color: 'var(--fg)' }}>{p.title}</h3>
                            </div>
                          </div>

                          {p.description && (
                            <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--fg-muted)' }}>
                              {p.description}
                            </p>
                          )}

                            {p.previewUrl ? (
                            <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg)' }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={p.previewUrl}
                                alt={p.title}
                                className="w-full h-auto block"
                                style={{ maxHeight: '280px', objectFit: 'contain' }}
                                loading="lazy"
                              />
                            </div>
                          ) : (
                            <div
                              className="rounded-xl p-3 text-xs font-mono leading-relaxed line-clamp-3 cursor-pointer"
                              style={{ background: 'var(--bg)', color: 'var(--fg-muted)', border: '1px solid var(--border)' }}
                              title={p.prompt}
                            >
                              {p.prompt}
                            </div>
                          )}

                          <div className="flex gap-2 mt-auto">
                            <button
                              onClick={() => useLibraryPrompt(p)}
                              className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                              style={{
                                background: 'linear-gradient(135deg, var(--accent) 0%, var(--primary) 100%)',
                                color: 'white',
                              }}
                            >
                              <Wand2 className="w-3 h-3" /> Use Prompt
                            </button>
                            <button
                              onClick={() => copyText(p.prompt, `lib-${p.id}`)}
                              className="px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5"
                              style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}
                            >
                              {copied === `lib-${p.id}` ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} /> : <Copy className="w-3.5 h-3.5" />}
                              {copied === `lib-${p.id}` ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Textarea({ label, value, onChange, placeholder, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>{label}</label>
      <textarea
        value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} rows={rows}
        className="w-full p-3 rounded-xl text-sm resize-none transition-all"
        style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
        onFocus={(e) => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px var(--primary-glow)' }}
        onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none' }}
      />
    </div>
  )
}

function SimpleSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { label: string; value: string }[] }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>{label}</label>
      <select
        value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 rounded-xl text-sm appearance-none transition-all"
        style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
      >
        {options.map((o) => <option key={o.value} value={o.value} style={{ background: 'var(--bg-2)' }}>{o.label}</option>)}
      </select>
    </div>
  )
}

function ActionBtn({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-30"
      style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}>
      {children}
    </button>
  )
}
