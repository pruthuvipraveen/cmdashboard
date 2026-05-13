'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSession } from 'next-auth/react'
import Header from '@/components/dashboard/Header'
import { useBrand } from '@/components/brand/useBrand'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { Database, Upload, Search, Trash2, X, Plus, Loader2, FileText, ChevronDown, Pencil, Save, ArrowUpDown } from 'lucide-react'

type SortOption = 'newest' | 'oldest' | 'title-asc' | 'title-desc' | 'type'

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  'title-asc': 'Title A–Z',
  'title-desc': 'Title Z–A',
  type: 'By type',
}

interface SampleListItem {
  id: number
  title: string
  type: string
  genre: string | null
  tags: string | null
  source: string | null
  imagePath: string | null
  excerpt: string
  createdAt: string
}

interface SampleDetail extends SampleListItem {
  content: string
  imagePrompt: string | null
}

export default function SamplesPage() {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'admin'
  const { activeBrand } = useBrand()
  const activeBrandId = activeBrand?.id ?? null

  const [items, setItems] = useState<SampleListItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [sort, setSort] = useState<SortOption>('newest')
  const [types, setTypes] = useState<string[]>([])

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detail, setDetail] = useState<SampleDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const [importing, setImporting] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newType, setNewType] = useState('story')
  const [newGenre, setNewGenre] = useState('')
  const [newTags, setNewTags] = useState('')
  const [saving, setSaving] = useState(false)

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchPage = useCallback(async (pageNum: number, q: string, t: string, s: SortOption, brandId: number | null, replace: boolean) => {
    if (replace) setLoading(true); else setLoadingMore(true)
    const params = new URLSearchParams({ page: String(pageNum), sort: s })
    if (q) params.set('search', q)
    if (t) params.set('type', t)
    if (brandId) params.set('brandId', String(brandId))
    const res = await fetch(`/api/samples?${params}`)
    if (!res.ok) {
      const msg = await res.json().catch(() => ({ error: 'Unknown error' }))
      console.error('[fetchPage]', res.status, msg)
      if (replace) setLoading(false); else setLoadingMore(false)
      return
    }
    const data = await res.json()
    setItems((prev) => replace ? (data.samples ?? []) : [...prev, ...(data.samples ?? [])])
    setTotal(data.total ?? 0)
    setPage(data.page ?? 1)
    setPages(data.pages ?? 1)
    if (replace) setLoading(false); else setLoadingMore(false)
  }, [])

  const fetchTypes = useCallback(async () => {
    const res = await fetch('/api/samples/types')
    if (res.ok) {
      const data = await res.json()
      setTypes(data.types ?? [])
    }
  }, [])

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      setSelectedId(null)
      setDetail(null)
      fetchPage(1, search, typeFilter, sort, activeBrandId, true)
    }, search ? 300 : 0)
    return () => { if (searchTimer.current) clearTimeout(searchTimer.current) }
  }, [search, typeFilter, sort, activeBrandId, fetchPage])

  useEffect(() => { fetchTypes() }, [fetchTypes])

  useEffect(() => {
    if (selectedId === null) { setDetail(null); return }
    setDetailLoading(true)
    fetch(`/api/samples/${selectedId}`)
      .then((r) => r.json())
      .then((d) => setDetail(d))
      .finally(() => setDetailLoading(false))
  }, [selectedId])

  function loadMore() {
    if (page < pages && !loadingMore) fetchPage(page + 1, search, typeFilter, sort, activeBrandId, false)
  }

  async function addSample() {
    if (!newTitle.trim() || !newContent.trim()) return
    setSaving(true)
    await fetch('/api/samples', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle, content: newContent, type: newType, genre: newGenre, tags: newTags, brandId: activeBrandId }),
    })
    setSaving(false)
    setAdding(false)
    setNewTitle(''); setNewContent(''); setNewGenre(''); setNewTags('')
    fetchPage(1, search, typeFilter, sort, activeBrandId, true)
    fetchTypes()
  }

  async function importFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      const isExcel = /\.(xlsx|xls|csv)$/i.test(file.name)
      if (isExcel) {
        const form = new FormData()
        form.append('file', file)
        if (activeBrandId) form.append('brandId', String(activeBrandId))
        const res = await fetch('/api/samples/import', { method: 'POST', body: form })
        const data = await res.json()
        if (!res.ok) alert(data.error ?? 'Import failed')
      } else {
        const text = await file.text()
        const data = JSON.parse(text)
        const importItems = Array.isArray(data) ? data : [data]
        const res = await fetch('/api/samples/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: importItems, brandId: activeBrandId }),
        })
        if (!res.ok) alert((await res.json()).error ?? 'Import failed')
      }
      fetchPage(1, search, typeFilter, sort, activeBrandId, true)
      fetchTypes()
    } catch (err) {
      alert('Failed to parse file.')
      console.error(err)
    }
    setImporting(false)
    e.target.value = ''
  }

  async function deleteSample(id: number) {
    await fetch(`/api/samples/${id}`, { method: 'DELETE' })
    if (selectedId === id) { setSelectedId(null); setDetail(null) }
    setItems((prev) => prev.filter((s) => s.id !== id))
    setTotal((t) => t - 1)
  }

  function startEditing() {
    if (!detail) return
    setNewTitle(detail.title)
    setNewContent(detail.content)
    setNewType(detail.type)
    setNewGenre(detail.genre ?? '')
    setNewTags(detail.tags ?? '')
    setEditing(true)
    setAdding(false)
  }

  async function saveEdit() {
    if (!detail || !newTitle.trim() || !newContent.trim()) return
    setSaving(true)
    const res = await fetch(`/api/samples/${detail.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        content: newContent,
        type: newType,
        genre: newGenre,
        tags: newTags,
        source: detail.source,
      }),
    })
    setSaving(false)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert(data.error ?? 'Failed to save')
      return
    }
    setEditing(false)
    setNewTitle(''); setNewContent(''); setNewGenre(''); setNewTags('')
    fetchPage(1, search, typeFilter, sort, activeBrandId, true)
    fetchTypes()
    const updated = await fetch(`/api/samples/${detail.id}`).then((r) => r.json())
    setDetail(updated)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header
        title={`Content Library · ${activeBrand?.name ?? 'All Brands'}`}
        description="Your content database for AI generation and prompt enhancement"
      />
      <div className="flex flex-1 overflow-hidden">

        {/* ── List panel ── */}
        <div className="flex flex-col w-96 shrink-0 border-r overflow-hidden" style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
          <div className="p-4 border-b space-y-3" style={{ borderColor: 'var(--border)' }}>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search library…"
                  className="pl-8"
                />
              </div>
              {isAdmin && (
                <Button
                  size="icon"
                  onClick={() => { setAdding(true); setEditing(false); setSelectedId(null); setDetail(null) }}
                  className="shrink-0"
                  style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              )}
            </div>

            <Tabs value={typeFilter} onValueChange={(v) => setTypeFilter(v === typeFilter ? '' : v)}>
              <TabsList className="flex-wrap h-auto gap-1 bg-transparent p-0">
                <TabsTrigger
                  value=""
                  className={cn('px-2.5 py-1 rounded-full text-xs h-auto', !typeFilter && 'bg-primary/10 text-primary')}
                >
                  All
                </TabsTrigger>
                {types.map((t) => (
                  <TabsTrigger
                    key={t}
                    value={t}
                    className="px-2.5 py-1 rounded-full text-xs h-auto capitalize"
                  >
                    {t}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="relative">
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none text-muted-foreground" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="w-full pl-8 pr-8 py-2 rounded-xl text-xs font-medium appearance-none cursor-pointer"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
              >
                {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                  <option key={key} value={key}>{SORT_LABELS[key]}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none text-muted-foreground" />
            </div>

            <div className="flex items-center justify-between">
              {isAdmin ? (
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium py-1.5 px-3 rounded-xl"
                  style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}>
                  {importing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  Import Excel / JSON
                  <input type="file" accept=".xlsx,.xls,.csv,.json" className="hidden" onChange={importFile} />
                </label>
              ) : <span />}
              {!loading && (
                <span className="text-xs text-muted-foreground">{items.length} / {total}</span>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--primary)' }} />
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-center p-4">
                <Database className="w-8 h-8 mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {total === 0 ? 'Empty library. Import Excel or add manually.' : 'No results found'}
                </p>
              </div>
            ) : (
              <>
                {items.map((s) => (
                  <motion.div key={s.id} layout
                    onClick={() => setSelectedId(s.id)}
                    className="p-3 rounded-xl mb-1.5 cursor-pointer group transition-all"
                    style={{
                      background: selectedId === s.id ? 'var(--primary-glow)' : 'transparent',
                      border: `1px solid ${selectedId === s.id ? 'rgba(239,76,74,0.2)' : 'transparent'}`,
                    }}
                    onMouseEnter={(e) => { if (selectedId !== s.id) (e.currentTarget as HTMLDivElement).style.background = 'var(--card)' }}
                    onMouseLeave={(e) => { if (selectedId !== s.id) (e.currentTarget as HTMLDivElement).style.background = 'transparent' }}>
                    <div className="flex items-start gap-2.5">
                      {s.imagePath && (
                        <div className="shrink-0 w-14 h-14 rounded-lg overflow-hidden border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={s.imagePath} alt="" className="w-full h-full object-cover" loading="lazy" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{s.title}</p>
                        <p className="text-xs mt-0.5 line-clamp-2 text-muted-foreground" style={{ lineHeight: '1.5' }}>
                          {s.excerpt}
                        </p>
                        <div className="flex gap-1.5 mt-1.5">
                          <Badge variant="secondary" className="capitalize text-[10px] px-1.5 py-0.5">{s.type}</Badge>
                          {s.genre && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">{s.genre}</Badge>
                          )}
                        </div>
                      </div>
                      {isAdmin && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 h-7 w-7 shrink-0"
                          style={{ color: 'var(--danger)' }}
                          onClick={(e) => { e.stopPropagation(); deleteSample(s.id) }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}

                {page < pages && (
                  <Button
                    variant="outline"
                    className="w-full mt-1"
                    onClick={loadMore}
                    disabled={loadingMore}
                  >
                    {loadingMore
                      ? <><Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> Loading…</>
                      : <><ChevronDown className="w-3.5 h-3.5 mr-1.5" /> Load more ({total - items.length} remaining)</>}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {/* ── Detail panel ── */}
        <div className="flex-1 overflow-y-auto p-6" style={{ background: 'var(--bg)' }}>
          <AnimatePresence mode="wait">
            {(adding || editing) ? (
              <motion.div key={editing ? 'edit' : 'add'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="max-w-2xl space-y-4">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-base font-semibold">
                    {editing ? 'Edit Library Item' : 'Add to Content Library'}
                  </h2>
                  <Button variant="ghost" size="icon" onClick={() => { setAdding(false); setEditing(false) }}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <InputField label="Title" value={newTitle} onChange={setNewTitle} placeholder="Sample title…" />
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type</Label>
                    <select value={newType} onChange={(e) => setNewType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl text-sm"
                      style={{ background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--fg)' }}>
                      <option value="story">Story</option>
                      <option value="script">Script</option>
                      <option value="article">Article</option>
                      <option value="dialogue">Dialogue</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <InputField label="Genre" value={newGenre} onChange={setNewGenre} placeholder="Fantasy…" />
                  <InputField label="Tags (comma-separated)" value={newTags} onChange={setNewTags} placeholder="action, hero…" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Content</Label>
                  <Textarea
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    rows={12}
                    placeholder="Paste your sample content here…"
                    className="resize-none"
                    style={{ lineHeight: '1.7' }}
                  />
                </div>
                <Button
                  onClick={editing ? saveEdit : addSample}
                  disabled={!newTitle.trim() || !newContent.trim() || saving}
                  style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                  {saving ? 'Saving…' : editing ? 'Save Changes' : 'Save to Library'}
                </Button>
              </motion.div>

            ) : selectedId !== null ? (
              <motion.div key={selectedId} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="max-w-2xl">
                {detailLoading || !detail ? (
                  <div className="flex items-center justify-center h-48">
                    <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--primary)' }} />
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <h2 className="text-lg font-semibold">{detail.title}</h2>
                        <div className="flex gap-2 mt-2 flex-wrap">
                          <Badge variant="secondary" className="capitalize">{detail.type}</Badge>
                          {detail.genre && <Badge variant="outline">{detail.genre}</Badge>}
                          {detail.source && (
                            <Badge variant="outline">{detail.source.replace('facebook:', 'fb: ')}</Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {isAdmin && (
                          <>
                            <Button variant="ghost" size="icon" onClick={startEditing} aria-label="Edit">
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              style={{ color: 'var(--danger)' }}
                              onClick={() => deleteSample(detail.id)}
                              aria-label="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedId(null); setDetail(null) }}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {detail.imagePath && (
                      <div className="mb-5 rounded-2xl overflow-hidden border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={detail.imagePath} alt={detail.title} className="w-full object-cover" style={{ maxHeight: '320px' }} />
                      </div>
                    )}

                    <div className="rounded-2xl p-6 border" style={{ background: 'var(--card)' }}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ lineHeight: '1.8' }}>
                        {detail.content}
                      </p>
                    </div>

                    {detail.imagePrompt && (
                      <div className="mt-4 rounded-2xl p-4 border" style={{ background: 'var(--bg-2)' }}>
                        <p className="text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">Image Prompt</p>
                        <p className="text-xs leading-relaxed text-muted-foreground" style={{ lineHeight: '1.7' }}>{detail.imagePrompt}</p>
                      </div>
                    )}

                    {detail.tags && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {detail.tags.split(',').map((t) => (
                          <Badge key={t} variant="outline">#{t.trim()}</Badge>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </motion.div>

            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                  <FileText className="w-7 h-7" />
                </div>
                <p className="text-base font-medium mb-1">Select an item to view</p>
                <p className="text-sm text-muted-foreground">
                  {isAdmin ? 'Or click + to add new content' : 'Browse the curated content library'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  )
}

function InputField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}
