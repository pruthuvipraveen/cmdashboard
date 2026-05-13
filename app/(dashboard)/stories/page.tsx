'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '@/components/dashboard/Header'
import {
  BookOpen,
  Sparkles,
  Save,
  Trash2,
  Copy,
  Check,
  ChevronDown,
  Wand2,
  Loader2,
} from 'lucide-react'

const GENRES = ['Fantasy', 'Sci-Fi', 'Thriller', 'Romance', 'Horror', 'Mystery', 'Adventure', 'Drama', 'Comedy']
const LENGTHS = [
  { label: 'Short (~300w)', value: 'short' },
  { label: 'Medium (~800w)', value: 'medium' },
  { label: 'Long (~1500w)', value: 'long' },
]
const TONES = ['Cinematic', 'Poetic', 'Dark', 'Whimsical', 'Tense', 'Emotional', 'Satirical']

export default function StoriesPage() {
  const [prompt, setPrompt] = useState('')
  const [genre, setGenre] = useState('')
  const [tone, setTone] = useState('')
  const [length, setLength] = useState('medium')
  const [usesamples, setUseSamples] = useState(true)
  const [model, setModel] = useState('gpt-4o-mini')
  const [provider, setProvider] = useState<'openai' | 'ollama'>('openai')
  const [output, setOutput] = useState('')
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const [ollamaModels, setOllamaModels] = useState<string[]>([])
  const outputRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (provider === 'ollama') {
      fetch('/api/settings/ollama-models')
        .then((r) => r.json())
        .then((d) => setOllamaModels(d.models ?? []))
        .catch(() => {})
    }
  }, [provider])

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [output])

  async function generate() {
    if (!prompt.trim()) return
    setLoading(true)
    setOutput('')
    setTitle('')
    setError('')
    setSaved(false)
    abortRef.current = new AbortController()

    try {
      const res = await fetch('/api/generate/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, genre, tone, length, useSamples: usesamples, model, provider }),
        signal: abortRef.current.signal,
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
        const chunk = decoder.decode(value)
        full += chunk
        setOutput(full)
      }

      const firstLine = full.split('\n')[0].replace(/^#+ /, '').trim()
      setTitle(firstLine.slice(0, 80) || 'Untitled Story')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError((e as Error).message)
      }
    } finally {
      setLoading(false)
    }
  }

  async function save() {
    if (!output || !title) return
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'story', title, content: output, promptUsed: prompt, model }),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  function copy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function stop() {
    abortRef.current?.abort()
    setLoading(false)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header title="Story Generator" description="Create compelling stories with AI" />
      <div className="flex flex-1 overflow-hidden">
        {/* Controls */}
        <div
          className="w-80 shrink-0 flex flex-col overflow-y-auto p-5 gap-4 border-r"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
        >
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
              Story Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A lone astronaut discovers a signal from a dead civilization…"
              rows={5}
              className="w-full p-3 rounded-xl text-sm resize-none transition-all"
              style={{
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                color: 'var(--fg)',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--primary)'
                e.target.style.boxShadow = '0 0 0 3px var(--primary-glow)'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--border)'
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>

          <SelectField
            label="Genre"
            value={genre}
            onChange={setGenre}
            options={[{ label: 'Any genre', value: '' }, ...GENRES.map((g) => ({ label: g, value: g }))]}
          />
          <SelectField
            label="Tone"
            value={tone}
            onChange={setTone}
            options={[{ label: 'Any tone', value: '' }, ...TONES.map((t) => ({ label: t, value: t }))]}
          />
          <SelectField
            label="Length"
            value={length}
            onChange={setLength}
            options={LENGTHS}
          />

          <div className="pt-1 border-t" style={{ borderColor: 'var(--border)' }}>
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--fg-muted)' }}>
              AI Provider
            </p>
            <div className="grid grid-cols-2 gap-2 mb-3">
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

            {provider === 'openai' ? (
              <SelectField
                label="Model"
                value={model}
                onChange={setModel}
                options={[
                  { label: 'GPT-4o Mini', value: 'gpt-4o-mini' },
                  { label: 'GPT-4o', value: 'gpt-4o' },
                  { label: 'GPT-4 Turbo', value: 'gpt-4-turbo' },
                ]}
              />
            ) : (
              <SelectField
                label="Model"
                value={model}
                onChange={setModel}
                options={
                  ollamaModels.length > 0
                    ? ollamaModels.map((m) => ({ label: m, value: m }))
                    : [{ label: 'llama3.2', value: 'llama3.2' }]
                }
              />
            )}
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <div
              onClick={() => setUseSamples(!usesamples)}
              className="w-10 h-5 rounded-full relative transition-colors"
              style={{ background: usesamples ? 'var(--primary)' : 'var(--bg-3)' }}
            >
              <div
                className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform"
                style={{ transform: usesamples ? 'translateX(22px)' : 'translateX(2px)' }}
              />
            </div>
            <span className="text-sm" style={{ color: 'var(--fg-muted)' }}>
              Use sample references
            </span>
          </label>

          <button
            onClick={loading ? stop : generate}
            disabled={!prompt.trim() && !loading}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-40"
            style={{
              background: loading
                ? 'rgba(239,68,68,0.8)'
                : 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
              boxShadow: loading ? 'none' : '0 4px 20px var(--primary-glow)',
            }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Stop
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Wand2 className="w-4 h-4" />
                Generate Story
              </span>
            )}
          </button>
        </div>

        {/* Output */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {error && (
            <div
              className="mx-6 mt-4 p-3 rounded-xl text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-between px-6 py-3 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" style={{ color: 'var(--primary)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>
                {title || 'Output'}
              </span>
              {loading && (
                <span className="shimmer-text text-xs">Writing…</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <ActionBtn onClick={copy} disabled={!output}>
                {copied ? <Check className="w-4 h-4" style={{ color: 'var(--success)' }} /> : <Copy className="w-4 h-4" />}
              </ActionBtn>
              <ActionBtn onClick={save} disabled={!output || saved}>
                {saved ? <Check className="w-4 h-4" style={{ color: 'var(--success)' }} /> : <Save className="w-4 h-4" />}
              </ActionBtn>
              <ActionBtn onClick={() => { setOutput(''); setTitle('') }} disabled={!output}>
                <Trash2 className="w-4 h-4" />
              </ActionBtn>
            </div>
          </div>

          <div
            ref={outputRef}
            className="flex-1 overflow-y-auto p-6"
            style={{ background: 'var(--bg)' }}
          >
            {!output && !loading ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}
                >
                  <Sparkles className="w-7 h-7" />
                </div>
                <p className="text-base font-medium mb-1" style={{ color: 'var(--fg)' }}>
                  Ready to generate
                </p>
                <p className="text-sm max-w-xs" style={{ color: 'var(--fg-muted)' }}>
                  Enter a prompt and click Generate Story to create your content
                </p>
              </div>
            ) : (
              <div
                className="prose prose-invert max-w-none text-sm leading-relaxed"
                style={{ color: 'var(--fg)', fontFamily: 'var(--font-mono)' }}
              >
                <pre className="whitespace-pre-wrap font-sans">{output}</pre>
                {loading && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="inline-block w-0.5 h-4 ml-0.5 align-middle"
                    style={{ background: 'var(--primary)' }}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { label: string; value: string }[]
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2.5 pr-8 rounded-xl text-sm appearance-none transition-all"
          style={{
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            color: 'var(--fg)',
          }}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} style={{ background: 'var(--bg-2)' }}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--fg-muted)' }} />
      </div>
    </div>
  )
}

function ActionBtn({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-30"
      style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}
      onMouseEnter={(e) => {
        if (!disabled) (e.currentTarget as HTMLButtonElement).style.color = 'var(--fg)'
      }}
      onMouseLeave={(e) => {
        ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--fg-muted)'
      }}
    >
      {children}
    </button>
  )
}
