'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSession } from 'next-auth/react'
import Header from '@/components/dashboard/Header'
import {
  Plus, Trash2, Wand2, Loader2, X, Save,
  Image as ImageIcon, Video, Sparkles, ChevronDown, ChevronUp, Lock,
} from 'lucide-react'

type CustomStyle = {
  id: number
  userId: number
  name: string
  type: 'image' | 'video'
  category: string
  description: string
  prompt: string | null
  bibleHint: string | null
  keywords: string | null
  createdAt: string
}

const IMAGE_CATEGORIES = [
  'General',
  'Product Marketing',
  'E-commerce Main Image',
  'Social Media Post',
  'YouTube Thumbnail',
  'Infographic / Edu Visual',
  'Profile / Avatar',
  'Game Asset',
  'Comic / Storyboard',
]

const VIDEO_CATEGORIES = [
  'Cinematic',
  'Director',
  'Animation',
  'Commercial',
  'Documentary',
  'Drama',
  'Genre',
  'Experimental',
  'Social',
]

const BLANK_FORM = {
  name: '',
  type: 'image' as 'image' | 'video',
  category: '',
  description: '',
  prompt: '',
  bibleHint: '',
  keywords: '',
}

export default function StylesPage() {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'admin'

  const [styles, setStyles] = useState<CustomStyle[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'image' | 'video'>('image')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(BLANK_FORM)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [catOpen, setCatOpen] = useState(false)
  const catRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/styles')
      .then((r) => r.json())
      .then((data) => setStyles(data.custom ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function openForm(type?: 'image' | 'video') {
    setForm({ ...BLANK_FORM, type: type ?? activeTab })
    setSaveError('')
    setAiError('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setSaveError('')
    setAiError('')
  }

  async function handleSave() {
    if (!form.name.trim() || !form.category.trim()) {
      setSaveError('Name and category are required.')
      return
    }
    const hasContent = form.type === 'image' ? form.prompt.trim() : form.bibleHint.trim()
    if (!hasContent) {
      setSaveError(`${form.type === 'image' ? 'Prompt template' : 'Style bible hint'} is required.`)
      return
    }
    setSaving(true)
    setSaveError('')
    try {
      const res = await fetch('/api/styles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'Failed to save style')
      }
      const created: CustomStyle = await res.json()
      setStyles((prev) => [created, ...prev])
      closeForm()
    } catch (e) {
      setSaveError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    setDeletingId(id)
    try {
      await fetch(`/api/styles/${id}`, { method: 'DELETE' })
      setStyles((prev) => prev.filter((s) => s.id !== id))
    } catch {
      // silently ignore
    } finally {
      setDeletingId(null)
    }
  }

  async function handleAiAssist() {
    const desc = form.description.trim()
    if (!desc) {
      setAiError('Add a description first so the AI knows what to generate.')
      return
    }
    setAiLoading(true)
    setAiError('')
    const field = form.type === 'video' ? 'bibleHint' : 'prompt'
    setForm((f) => ({ ...f, [field]: '' }))

    try {
      const res = await fetch('/api/studio/style-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: desc, type: form.type }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'AI assist failed')
      }
      const reader = res.body?.getReader()
      if (!reader) throw new Error('No response body')
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        setForm((f) => ({ ...f, [field]: (f[field] as string) + chunk }))
      }
    } catch (e) {
      setAiError((e as Error).message)
    } finally {
      setAiLoading(false)
    }
  }

  const imageStyles = styles.filter((s) => s.type === 'image')
  const videoStyles = styles.filter((s) => s.type === 'video')
  const displayed = activeTab === 'image' ? imageStyles : videoStyles
  const categories = activeTab === 'image' ? IMAGE_CATEGORIES : VIDEO_CATEGORIES

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      <Header
        title="Style Presets"
        description="Create and save your own image and video style templates. They'll appear in the Image and Video workflow pickers."
      />

      {/* Tab + new button */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-2)' }}>
          {(['image', 'video'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                background: activeTab === t ? 'var(--card)' : 'transparent',
                color: activeTab === t ? 'var(--fg)' : 'var(--fg-muted)',
                boxShadow: activeTab === t ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              {t === 'image' ? <ImageIcon className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
              {t === 'image' ? 'Image' : 'Video'}
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full"
                style={{ background: 'var(--bg)', color: 'var(--fg-subtle)' }}
              >
                {t === 'image' ? imageStyles.length : videoStyles.length}
              </span>
            </button>
          ))}
        </div>
        {isAdmin ? (
          <button
            onClick={() => openForm(activeTab)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{ background: 'var(--primary)', color: '#fff' }}
          >
            <Plus className="w-4 h-4" />
            New Style
          </button>
        ) : (
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium"
            style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)', border: '1px solid var(--border)' }}
          >
            <Lock className="w-3.5 h-3.5" />
            Admin only
          </div>
        )}
      </div>

      {/* New style form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="rounded-2xl p-5 flex flex-col gap-4"
            style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                New {form.type === 'image' ? 'Image' : 'Video'} Style
              </h2>
              <button onClick={closeForm} style={{ color: 'var(--fg-muted)' }}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Type toggle */}
            <div className="flex gap-2">
              {(['image', 'video'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setForm((f) => ({ ...f, type: t, prompt: '', bibleHint: '' }))}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: form.type === t ? 'var(--primary-glow)' : 'var(--bg-2)',
                    border: `1px solid ${form.type === t ? 'var(--primary)' : 'var(--border)'}`,
                    color: form.type === t ? 'var(--primary-hover)' : 'var(--fg-muted)',
                  }}
                >
                  {t === 'image' ? <ImageIcon className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                  {t === 'image' ? 'Image' : 'Video'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>
                  Name <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Brand Warm Sunset"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="px-3 py-2 rounded-xl text-sm"
                  style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
                />
              </div>

              {/* Category */}
              <div className="flex flex-col gap-1.5" ref={catRef}>
                <label className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>
                  Category <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Commercial"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    onFocus={() => setCatOpen(true)}
                    className="w-full px-3 py-2 rounded-xl text-sm pr-8"
                    style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
                  />
                  <button
                    type="button"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--fg-muted)' }}
                    onClick={() => setCatOpen((o) => !o)}
                  >
                    {catOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {catOpen && (
                    <div
                      className="absolute top-full mt-1 left-0 right-0 rounded-xl py-1 z-20 shadow-lg"
                      style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                    >
                      {categories
                        .filter((c) => !form.category || c.toLowerCase().includes(form.category.toLowerCase()))
                        .map((c) => (
                          <button
                            key={c}
                            type="button"
                            className="w-full text-left px-3 py-1.5 text-xs hover:bg-[var(--bg-2)] transition-colors"
                            style={{ color: 'var(--fg)' }}
                            onClick={() => { setForm((f) => ({ ...f, category: c })); setCatOpen(false) }}
                          >
                            {c}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>
                Description
                <span className="ml-2 font-normal opacity-70">— also used by the AI assist button</span>
              </label>
              <input
                type="text"
                placeholder={form.type === 'image'
                  ? 'e.g. Warm cinematic look with golden hour light and film grain'
                  : 'e.g. Action-packed sports ad with dynamic cuts and neon accent lighting'}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="px-3 py-2 rounded-xl text-sm"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
              />
            </div>

            {/* Prompt / Bible hint */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>
                  {form.type === 'image' ? 'Prompt Template' : 'Style Bible Hint'}
                  <span style={{ color: 'var(--danger)' }}> *</span>
                </label>
                <button
                  type="button"
                  onClick={handleAiAssist}
                  disabled={aiLoading}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: 'var(--accent-glow)',
                    color: 'var(--accent)',
                    opacity: aiLoading ? 0.6 : 1,
                  }}
                >
                  {aiLoading
                    ? <Loader2 className="w-3 h-3 animate-spin" />
                    : <Wand2 className="w-3 h-3" />}
                  Generate style DNA from description
                </button>
              </div>
              <textarea
                rows={5}
                placeholder={form.type === 'image'
                  ? 'e.g. Shot on 35mm Kodak Vision 3, warm golden-hour lighting with soft lens flare. Rich amber and terracotta palette, lifted shadows. Shallow depth of field at T2.0 on 50mm. Film grain overlay, slightly desaturated highlights. Nostalgic and cinematic.'
                  : 'e.g. 35mm anamorphic lens at T2.8. Warm golden-hour key light from a low angle, cool blue fill from the opposite side. Slow 24fps Steadicam moves with deliberate pauses. Muted earthy palette with occasional sun-flare. Soft lens breathing on close-ups.'}
                value={form.type === 'image' ? form.prompt : form.bibleHint}
                onChange={(e) =>
                  setForm((f) =>
                    form.type === 'image'
                      ? { ...f, prompt: e.target.value }
                      : { ...f, bibleHint: e.target.value },
                  )
                }
                className="px-3 py-2.5 rounded-xl text-sm leading-relaxed resize-none"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
              />
              {aiError && (
                <p className="text-xs" style={{ color: 'var(--danger)' }}>{aiError}</p>
              )}
            </div>

            {/* Keywords */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>
                Keywords
                <span className="ml-2 font-normal opacity-70">— comma-separated, used for search</span>
              </label>
              <input
                type="text"
                placeholder="e.g. golden hour, cinematic, warm, film grain"
                value={form.keywords}
                onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
                className="px-3 py-2 rounded-xl text-sm"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
              />
            </div>

            {saveError && (
              <p className="text-xs px-1" style={{ color: 'var(--danger)' }}>{saveError}</p>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                onClick={closeForm}
                className="px-4 py-2 rounded-xl text-sm font-medium"
                style={{ color: 'var(--fg-muted)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: 'var(--primary)',
                  color: '#fff',
                  opacity: saving ? 0.7 : 1,
                }}
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save Style
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Styles grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--fg-muted)' }} />
        </div>
      ) : displayed.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-4 py-20 rounded-2xl"
          style={{ border: '2px dashed var(--border)', color: 'var(--fg-muted)' }}
        >
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'var(--bg-2)' }}
          >
            <Sparkles className="w-6 h-6" style={{ color: 'var(--primary)' }} />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium" style={{ color: 'var(--fg)' }}>No {activeTab} styles yet</p>
            <p className="text-xs mt-1">Create your first preset to reuse across workflows.</p>
          </div>
          {isAdmin && (
            <button
              onClick={() => openForm(activeTab)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              <Plus className="w-4 h-4" />
              Create First Style
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {displayed.map((s) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="rounded-2xl p-4 flex flex-col gap-3 relative group"
                style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
              >
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(s.id)}
                    disabled={deletingId === s.id}
                    className="absolute top-3 right-3 w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }}
                    title="Delete style"
                  >
                    {deletingId === s.id
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                )}

                <div className="flex items-center gap-2 flex-wrap pr-8">
                  <span
                    className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium"
                    style={{
                      background: s.type === 'image' ? 'rgba(239,76,74,0.12)' : 'rgba(16,185,129,0.12)',
                      color: s.type === 'image' ? '#ef4c4a' : '#10b981',
                    }}
                  >
                    {s.type === 'image' ? <ImageIcon className="w-2.5 h-2.5" /> : <Video className="w-2.5 h-2.5" />}
                    {s.type}
                  </span>
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}
                  >
                    {s.category}
                  </span>
                </div>

                <h3 className="text-sm font-semibold leading-snug" style={{ color: 'var(--fg)' }}>
                  {s.name}
                </h3>

                {s.description && (
                  <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--fg-muted)' }}>
                    {s.description}
                  </p>
                )}

                <p className="text-xs leading-relaxed line-clamp-3 italic" style={{ color: 'var(--fg-subtle)' }}>
                  {s.type === 'image' ? s.prompt : s.bibleHint}
                </p>

                {s.keywords && (
                  <div className="flex flex-wrap gap-1 mt-auto pt-1">
                    {s.keywords.split(',').slice(0, 4).map((k) => (
                      <span
                        key={k}
                        className="text-[10px] px-1.5 py-0.5 rounded-md"
                        style={{ background: 'var(--bg-2)', color: 'var(--fg-subtle)' }}
                      >
                        {k.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
