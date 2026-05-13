'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import Header from '@/components/dashboard/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBrand } from '@/components/brand/useBrand'
import {
  Search,
  Copy,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Video,
  FileText,
  BookOpen,
  Check,
  Clock,
  Loader2,
} from 'lucide-react'

export type HistoryItem = {
  id: number
  type: string
  title: string
  content: string
  promptUsed: string | null
  model: string | null
  settings: string | null
  createdAt: string
}

type FilterType = 'all' | 'image_prompt' | 'video_storyboard' | 'content_rewrite'

const TYPE_LABELS: Record<FilterType, string> = {
  all: 'All',
  image_prompt: 'Image Prompts',
  video_storyboard: 'Video Storyboards',
  content_rewrite: 'Rewrites',
}

const TYPE_COLORS: Record<string, string> = {
  image_prompt: 'var(--accent)',
  video_storyboard: 'var(--success)',
  content_rewrite: 'var(--primary)',
  story: 'var(--primary)',
  video_prompt: 'var(--success)',
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  image_prompt: ImageIcon,
  video_storyboard: Video,
  content_rewrite: FileText,
  story: BookOpen,
  video_prompt: Video,
}

const PREVIEW_LENGTH = 220

export default function HistoryClient() {
  const { activeBrand } = useBrand()
  const activeBrandId = activeBrand?.id ?? null

  const [items, setItems] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState<FilterType>('all')
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [copiedId, setCopiedId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const params = new URLSearchParams()
    if (activeBrandId) params.set('brandId', String(activeBrandId))
    const qs = params.toString()
    fetch(`/api/history${qs ? `?${qs}` : ''}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (cancelled) return
        const rows: HistoryItem[] = (data.items ?? []).map((r: HistoryItem) => ({
          ...r,
          createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date(r.createdAt).toISOString(),
        }))
        setItems(rows)
      })
      .catch(() => {
        if (!cancelled) setItems([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [activeBrandId])

  const filtered = useMemo(() => {
    let result = items
    if (typeFilter !== 'all') result = result.filter((i) => i.type === typeFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (i) => i.title.toLowerCase().includes(q) || i.content.toLowerCase().includes(q)
      )
    }
    return result
  }, [items, typeFilter, search])

  async function copyItem(item: HistoryItem) {
    await navigator.clipboard.writeText(item.content)
    setCopiedId(item.id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <>
      <Header
        title={`History · ${activeBrand?.name ?? 'All Brands'}`}
        description="Your saved generations — last 50"
      />
      <div className="flex-1 overflow-auto p-8 animate-fade-in">
        <div className="max-w-4xl space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs value={typeFilter} onValueChange={(v) => setTypeFilter(v as FilterType)}>
              <TabsList>
                {(Object.keys(TYPE_LABELS) as FilterType[]).map((t) => (
                  <TabsTrigger key={t} value={t}>{TYPE_LABELS[t]}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or content…"
                className="pl-9"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--primary)' }} />
            </div>
          ) : (
            <>
              {filtered.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
                  {typeFilter !== 'all' || search ? ` · filtered from ${items.length}` : ''}
                </p>
              )}

              {filtered.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                      style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                      <Clock className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium mb-1">
                      {items.length === 0 ? 'No generations yet' : 'No results'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {items.length === 0
                        ? 'Complete a studio workflow to see saved generations here'
                        : 'Try adjusting your search or filter'}
                    </p>
                  </CardContent>
                </Card>
              )}

              <div className="grid gap-3">
                {filtered.map((item) => {
                  const color = TYPE_COLORS[item.type] ?? 'var(--primary)'
                  const Icon = TYPE_ICONS[item.type] ?? BookOpen
                  const isExpanded = expandedId === item.id
                  const isCopied = copiedId === item.id
                  const hasMore = item.content.length > PREVIEW_LENGTH
                  const displayContent = isExpanded ? item.content : item.content.slice(0, PREVIEW_LENGTH)

                  return (
                    <motion.div key={item.id} layout>
                      <Card className="overflow-hidden">
                        <CardContent className="p-5">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                              style={{ background: `${color}22`, color }}>
                              <Icon className="w-4 h-4" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">{item.title}</p>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <Badge variant="secondary" className="capitalize">
                                  {item.type.replace(/_/g, ' ')}
                                </Badge>
                                {item.model && (
                                  <span className="text-xs text-muted-foreground">{item.model}</span>
                                )}
                                <span className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyItem(item)}
                                className={cn(isCopied && 'text-green-600 border-green-200')}
                              >
                                {isCopied ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                                {isCopied ? 'Copied' : 'Copy'}
                              </Button>

                              {hasMore && (
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                                  aria-label={isExpanded ? 'Collapse' : 'Expand'}
                                >
                                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </Button>
                              )}
                            </div>
                          </div>

                          <div className="rounded-xl px-4 py-3 bg-muted/40 border">
                            <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground" style={{ lineHeight: '1.75' }}>
                              {displayContent}
                              {!isExpanded && hasMore && (
                                <button
                                  onClick={() => setExpandedId(item.id)}
                                  className="ml-1 font-medium"
                                  style={{ color: 'var(--primary-hover)' }}
                                >
                                  …more
                                </button>
                              )}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}

function formatDate(d: string | null) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
