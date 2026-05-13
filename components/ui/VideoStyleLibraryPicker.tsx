'use client'

import { useMemo, useState, useEffect } from 'react'
import { Search, Star, Check, Sparkles, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  VIDEO_STYLES,
  VIDEO_STYLE_CATEGORIES,
  getStylePreviews,
  type VideoStyleCategory,
} from '@/lib/video-styles'

export type AnyVideoStyle = {
  id: string
  label: string
  category: string
  desc: string
  bibleHint: string
  keywords: string[]
  bestFor: string
  sourceExamples: string[]
  featured?: boolean
  custom?: boolean
}

type CustomStyleRow = {
  id: number
  name: string
  type: string
  category: string
  description: string
  bibleHint: string | null
  keywords: string | null
}

function toAnyVideoStyle(s: CustomStyleRow): AnyVideoStyle {
  return {
    id: `custom_${s.id}`,
    label: s.name,
    category: s.category,
    desc: s.description,
    bibleHint: s.bibleHint ?? '',
    keywords: s.keywords ? s.keywords.split(',').map((k) => k.trim()).filter(Boolean) : [],
    bestFor: '',
    sourceExamples: [],
    custom: true,
  }
}

type Filter = 'All' | 'Featured' | VideoStyleCategory

const FILTERS: Filter[] = ['All', 'Featured', ...VIDEO_STYLE_CATEGORIES]

export function VideoStyleLibraryPicker({
  value,
  onChange,
}: {
  value: string
  onChange: (id: string, style: AnyVideoStyle) => void
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('All')
  const [customStyles, setCustomStyles] = useState<AnyVideoStyle[]>([])

  useEffect(() => {
    fetch('/api/styles')
      .then((r) => r.json())
      .then((data) => {
        const videoCustom = (data.custom ?? []).filter((s: CustomStyleRow) => s.type === 'video')
        setCustomStyles(videoCustom.map(toAnyVideoStyle))
      })
      .catch(() => {})
  }, [])

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { All: VIDEO_STYLES.length, Featured: 0 } as Record<Filter, number>
    for (const cat of VIDEO_STYLE_CATEGORIES) c[cat] = 0
    for (const s of VIDEO_STYLES) {
      c[s.category]++
      if (s.featured) c.Featured++
    }
    return c
  }, [])

  const filteredBuiltin = useMemo(() => {
    const q = search.trim().toLowerCase()
    return VIDEO_STYLES.filter((s) => {
      if (filter === 'Featured' && !s.featured) return false
      if (filter !== 'All' && filter !== 'Featured' && s.category !== filter) return false
      if (!q) return true
      return (
        s.label.toLowerCase().includes(q) ||
        s.desc.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.toLowerCase().includes(q)) ||
        s.bestFor.toLowerCase().includes(q) ||
        s.bibleHint.toLowerCase().includes(q)
      )
    })
  }, [search, filter])

  const filteredCustom = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (filter === 'Featured') return []
    return customStyles.filter((s) => {
      if (filter !== 'All' && s.category !== filter) return false
      if (!q) return true
      return (
        s.label.toLowerCase().includes(q) ||
        s.desc.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.toLowerCase().includes(q)) ||
        s.bibleHint.toLowerCase().includes(q)
      )
    })
  }, [search, filter, customStyles])

  const allStyles: AnyVideoStyle[] = [...VIDEO_STYLES, ...customStyles]
  const selected = allStyles.find((s) => s.id === value)

  function StyleCard({ s }: { s: AnyVideoStyle }) {
    const isSelected = value === s.id
    const previews = s.custom ? [] : getStylePreviews(s.id)
    const cover = previews[0]
    return (
      <Card
        className={cn(
          'cursor-pointer text-left overflow-hidden flex flex-col transition-all relative',
          'hover:border-primary/40',
          isSelected && 'border-primary bg-primary/5'
        )}
        onClick={() => onChange(s.id, s)}
      >
        {isSelected && (
          <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center z-10"
            style={{ background: 'var(--primary)' }}>
            <Check className="w-3 h-3 text-white" />
          </div>
        )}

        {cover ? (
          <div className="relative w-full overflow-hidden bg-muted" style={{ aspectRatio: '16 / 9' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cover}
              alt={`${s.label} preview from community library`}
              className="w-full h-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            {previews.length > 1 && (
              <span className="absolute bottom-1.5 right-1.5 text-[10px] px-1.5 py-0.5 rounded-md font-medium backdrop-blur-sm"
                style={{ background: 'rgba(0,0,0,0.55)', color: '#fff' }}>
                +{previews.length - 1} more
              </span>
            )}
          </div>
        ) : (
          <div className="w-full flex items-center justify-center text-[11px] bg-muted text-muted-foreground"
            style={{ aspectRatio: '16 / 9' }}>
            {s.custom ? 'Custom style' : 'No preview available'}
          </div>
        )}

        <CardContent className="p-4 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {s.featured && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 gap-0.5" style={{ background: 'rgba(234,179,8,0.15)', color: '#ca8a04', borderColor: 'rgba(234,179,8,0.3)' }}>
                <Star className="w-2.5 h-2.5" /> Featured
              </Badge>
            )}
            {s.custom && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 gap-0.5" style={{ background: 'rgba(239,76,74,0.12)', color: '#ef4c4a', borderColor: 'rgba(239,76,74,0.2)' }}>
                <User className="w-2.5 h-2.5" /> My Style
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">{s.category}</Badge>
          </div>
          <h3 className="text-sm font-semibold leading-snug pr-6">{s.label}</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">{s.desc}</p>
          {s.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {s.keywords.slice(0, 4).map((k) => (
                <Badge key={k} variant="secondary" className="text-[10px] px-1.5 py-0.5">{k}</Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search styles, keywords, mood…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <p className="text-xs text-muted-foreground shrink-0">
          {filteredBuiltin.length + filteredCustom.length} of {VIDEO_STYLES.length + customStyles.length} style{VIDEO_STYLES.length + customStyles.length === 1 ? '' : 's'}
          {selected && (
            <> · <span style={{ color: 'var(--primary)' }}>{selected.label} selected</span></>
          )}
        </p>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
        <TabsList className="flex-wrap h-auto gap-1 justify-start">
          {FILTERS.map((f) => {
            const n = counts[f as Filter] ?? 0
            return (
              <TabsTrigger key={f} value={f} className="text-xs gap-1.5">
                {f === 'Featured' && <Star className="w-3 h-3" />}
                <span>{f}</span>
                <span className="opacity-60">{n}</span>
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Tabs>

      <ScrollArea className="h-[420px]">
        <div className="pr-4 space-y-5">
          {filteredCustom.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold mb-2 flex items-center gap-1.5 text-muted-foreground">
                <User className="w-3 h-3" /> My Styles
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredCustom.map((s) => <StyleCard key={s.id} s={s} />)}
              </div>
            </div>
          )}

          {filteredCustom.length > 0 && filteredBuiltin.length > 0 && (
            <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">Library</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredBuiltin.map((s) => <StyleCard key={s.id} s={s} />)}
          </div>
        </div>
      </ScrollArea>

      {selected && (
        <div className="rounded-2xl p-4 border text-xs leading-relaxed flex flex-col gap-3 bg-muted/30">
          {!selected.custom && (() => {
            const previews = getStylePreviews(selected.id)
            if (previews.length <= 1) return null
            return (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {previews.map((url, i) => (
                  <div key={url} className="shrink-0 rounded-lg overflow-hidden bg-muted"
                    style={{ width: 180, aspectRatio: '16 / 9' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`${selected.label} reference ${i + 1}`}
                      className="w-full h-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
                  </div>
                ))}
              </div>
            )
          })()}
          <div className="flex items-start gap-2">
            <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--primary)' }} />
            <div>
              {selected.bestFor && (
                <p className="font-semibold mb-1">
                  Best for: <span className="text-muted-foreground">{selected.bestFor}</span>
                </p>
              )}
              <p className="text-[11px] italic text-muted-foreground">
                Locked into the style bible: {selected.bibleHint}
              </p>
            </div>
          </div>
        </div>
      )}

      {filteredBuiltin.length === 0 && filteredCustom.length === 0 && (
        <div className="text-center py-8 text-sm text-muted-foreground">
          No styles match. Try clearing filters or search.
        </div>
      )}
    </div>
  )
}
