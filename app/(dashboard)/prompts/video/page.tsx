'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Header from '@/components/dashboard/Header'
import { Video, Wand2, Copy, Save, Trash2, Loader2, Sparkles, Check } from 'lucide-react'

const VIDEO_STYLES = [
  'Cinematic', 'Documentary', 'Music Video', 'Animation', 'Time-lapse',
  'Slow Motion', 'Found Footage', 'Drone Shot', 'POV', 'Stop Motion',
]

const CAMERAS_VIDEO = [
  'Wide establishing shot', 'Close-up', 'Tracking shot', 'Overhead drone',
  'Handheld', 'Steadicam', 'Time-lapse', 'Slow motion 240fps',
]

const MOODS = ['Epic', 'Mysterious', 'Romantic', 'Tense', 'Peaceful', 'Energetic', 'Melancholic', 'Whimsical']
const DURATIONS = [
  { label: '3-5 seconds', value: '3-5s' },
  { label: '5-10 seconds', value: '5-10s' },
  { label: '10-30 seconds', value: '10-30s' },
  { label: '30-60 seconds', value: '30-60s' },
]

const PLATFORMS = [
  { label: 'Sora', value: 'sora' },
  { label: 'Runway ML', value: 'runway' },
  { label: 'Pika Labs', value: 'pika' },
  { label: 'Kling AI', value: 'kling' },
  { label: 'Luma Dream Machine', value: 'luma' },
]

export default function VideoPromptsPage() {
  const [scene, setScene] = useState('')
  const [style, setStyle] = useState('')
  const [mood, setMood] = useState('')
  const [cameraMove, setCameraMove] = useState('')
  const [duration, setDuration] = useState('5-10s')
  const [platform, setPlatform] = useState('sora')
  const [extraDetails, setExtraDetails] = useState('')
  const [model, setModel] = useState('gpt-4o-mini')
  const [provider, setProvider] = useState<'openai' | 'ollama'>('openai')
  const [output, setOutput] = useState('')
  const [prompts, setPrompts] = useState<{ title: string; prompt: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [count, setCount] = useState(3)

  async function generate() {
    if (!scene.trim()) return
    setLoading(true)
    setError('')
    setOutput('')
    setPrompts([])

    try {
      const res = await fetch('/api/generate/video-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scene, style, mood, cameraMove, duration, platform, extraDetails, model, provider, count }),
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

      const blocks = full.split(/\n(?=Prompt \d+:|###)/).filter(Boolean)
      const parsed = blocks.map((b) => {
        const lines = b.trim().split('\n')
        const title = lines[0].replace(/^###\s*/, '').replace(/:$/, '').trim()
        const prompt = lines.slice(1).join('\n').trim()
        return { title, prompt: prompt || b }
      })
      if (parsed.length > 0 && parsed[0].prompt) setPrompts(parsed)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function saveAll() {
    if (!output) return
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'video_prompt',
        title: `Video prompts: ${scene.slice(0, 50)}`,
        content: output,
        promptUsed: scene,
        model,
      }),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header title="Video Prompt Generator" description="Create prompts for Sora, Runway, Pika & more" />
      <div className="flex flex-1 overflow-hidden">
        {/* Controls */}
        <div
          className="w-80 shrink-0 flex flex-col overflow-y-auto p-5 gap-4 border-r"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
        >
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Scene Description</label>
            <textarea
              value={scene} onChange={(e) => setScene(e.target.value)}
              placeholder="A red sports car racing through a futuristic neon city at night…"
              rows={4}
              className="w-full p-3 rounded-xl text-sm resize-none transition-all"
              style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px var(--primary-glow)' }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none' }}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Target Platform</label>
            <div className="grid grid-cols-2 gap-1.5">
              {PLATFORMS.map((p) => (
                <button key={p.value} onClick={() => setPlatform(p.value)}
                  className="py-2 px-3 rounded-lg text-xs font-medium transition-all text-left"
                  style={{
                    background: platform === p.value ? 'var(--primary-glow)' : 'var(--bg)',
                    border: `1px solid ${platform === p.value ? 'rgba(239,76,74,0.4)' : 'var(--border)'}`,
                    color: platform === p.value ? 'var(--primary-hover)' : 'var(--fg-muted)',
                  }}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Style</label>
            <div className="flex flex-wrap gap-1.5">
              {VIDEO_STYLES.map((s) => (
                <button key={s} onClick={() => setStyle(style === s ? '' : s)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: style === s ? 'rgba(16,185,129,0.12)' : 'var(--bg)',
                    border: `1px solid ${style === s ? 'rgba(16,185,129,0.4)' : 'var(--border)'}`,
                    color: style === s ? 'var(--success)' : 'var(--fg-muted)',
                  }}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Mood</label>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => (
                <button key={m} onClick={() => setMood(mood === m ? '' : m)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: mood === m ? 'var(--accent-glow)' : 'var(--bg)',
                    border: `1px solid ${mood === m ? 'rgba(244,130,87,0.4)' : 'var(--border)'}`,
                    color: mood === m ? 'var(--accent)' : 'var(--fg-muted)',
                  }}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Camera Movement</label>
            <select value={cameraMove} onChange={(e) => setCameraMove(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm appearance-none"
              style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}>
              <option value="">Any movement</option>
              {CAMERAS_VIDEO.map((c) => <option key={c} value={c} style={{ background: 'var(--bg-2)' }}>{c}</option>)}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Duration</label>
            <div className="grid grid-cols-2 gap-1.5">
              {DURATIONS.map((d) => (
                <button key={d.value} onClick={() => setDuration(d.value)}
                  className="py-2 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: duration === d.value ? 'var(--primary-glow)' : 'var(--bg)',
                    border: `1px solid ${duration === d.value ? 'rgba(239,76,74,0.4)' : 'var(--border)'}`,
                    color: duration === d.value ? 'var(--primary-hover)' : 'var(--fg-muted)',
                  }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Variants</label>
            <div className="flex gap-2">
              {[1, 3, 5].map((n) => (
                <button key={n} onClick={() => setCount(n)}
                  className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: count === n ? 'var(--primary-glow)' : 'var(--bg)',
                    border: `1px solid ${count === n ? 'rgba(239,76,74,0.4)' : 'var(--border)'}`,
                    color: count === n ? 'var(--primary-hover)' : 'var(--fg-muted)',
                  }}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <button onClick={generate} disabled={!scene.trim() || loading}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #ef4c4a 100%)', boxShadow: '0 4px 20px rgba(16,185,129,0.2)' }}>
            {loading ? (
              <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Generating…</span>
            ) : (
              <span className="flex items-center justify-center gap-2"><Wand2 className="w-4 h-4" /> Generate Prompts</span>
            )}
          </button>
        </div>

        {/* Output */}
        <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--bg)' }}>
          <div className="flex items-center justify-between px-6 py-3 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4" style={{ color: 'var(--success)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>Generated Prompts</span>
              {loading && <span className="shimmer-text text-xs">Generating…</span>}
            </div>
            <div className="flex gap-2">
              <button onClick={saveAll} disabled={!output || saved}
                className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30"
                style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}>
                {saved ? <Check className="w-4 h-4" style={{ color: 'var(--success)' }} /> : <Save className="w-4 h-4" />}
              </button>
              <button onClick={() => { setOutput(''); setPrompts([]) }} disabled={!output}
                className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30"
                style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {error && <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}>{error}</div>}

            {!output && !loading ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--success)' }}>
                  <Sparkles className="w-7 h-7" />
                </div>
                <p className="text-base font-medium mb-1" style={{ color: 'var(--fg)' }}>Ready to generate</p>
                <p className="text-sm max-w-xs" style={{ color: 'var(--fg-muted)' }}>Describe your video scene and click Generate</p>
              </div>
            ) : prompts.length > 0 ? (
              <div className="space-y-4">
                {prompts.map((p, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="rounded-2xl p-5 card-glow group"
                    style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--success)' }}>
                        {p.title || `Prompt ${i + 1}`}
                      </span>
                      <button onClick={() => navigator.clipboard.writeText(p.prompt)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all"
                        style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}>
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--fg)' }}>{p.prompt}</p>
                    <p className="text-xs mt-3 px-2 py-1 rounded-lg inline-block" style={{ background: 'var(--bg)', color: 'var(--fg-subtle)' }}>
                      {PLATFORMS.find(pl => pl.value === platform)?.label} · {duration}
                    </p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed" style={{ color: 'var(--fg)' }}>
                {output}
                {loading && (
                  <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }}
                    className="inline-block w-0.5 h-4 ml-0.5 align-middle" style={{ background: 'var(--success)' }} />
                )}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
