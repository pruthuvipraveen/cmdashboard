'use client'

import { useMemo, useState, useEffect } from 'react'
import { Search, Star, Check, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import libraryData from '@/lib/prompt-library.json'

export type LibraryPrompt = {
  id: number
  title: string
  category: string
  description: string
  prompt: string
  languages: string[]
  featured: boolean
  raycast: boolean
  previewUrl: string | null
  custom?: boolean
}

type CustomStyleRow = {
  id: number
  name: string
  category: string
  description: string
  prompt: string | null
  keywords: string | null
}

function toLibraryPrompt(s: CustomStyleRow): LibraryPrompt {
  return {
    id: s.id,
    title: s.name,
    category: s.category,
    description: s.description,
    prompt: s.prompt ?? '',
    languages: [],
    featured: false,
    raycast: false,
    previewUrl: null,
    custom: true,
  }
}

const BUILTIN = libraryData.prompts as LibraryPrompt[]
const ALL_CATEGORIES = ['All', ...Array.from(new Set(BUILTIN.map((p) => p.category)))]

export function StyleLibraryPicker({
  value,
  onChange,
}: {
  value: LibraryPrompt | null
  onChange: (p: LibraryPrompt | null) => void
}) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [customStyles, setCustomStyles] = useState<LibraryPrompt[]>([])

  useEffect(() => {
    fetch('/api/styles')
      .then((r) => r.json())
      .then((data) => {
        const imageCustom = (data.custom ?? []).filter((s: { type: string }) => s.type === 'image')
        setCustomStyles(imageCustom.map(toLibraryPrompt))
      })
      .catch(() => {})
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return BUILTIN.filter((p) => {
      const matchCat = category === 'All' || p.category === category
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [search, category])

  const filteredCustom = useMemo(() => {
    const q = search.toLowerCase()
    return customStyles.filter((p) => {
      const matchCat = category === 'All' || p.category === category
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [search, category, customStyles])

  function isSelected(p: LibraryPrompt) {
    return value?.id === p.id && !!value?.custom === !!p.custom
  }

  function StyleCard({ p }: { p: LibraryPrompt }) {
    const selected = isSelected(p)
    return (
      <Card
        className={cn(
          'cursor-pointer text-left flex flex-col gap-2 transition-all relative',
          'hover:border-primary/40',
          selected && 'border-primary bg-primary/5'
        )}
        onClick={() => onChange(selected ? null : p)}
      >
        {selected && (
          <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center z-10"
            style={{ background: 'var(--primary)' }}>
            <Check className="w-3 h-3 text-white" />
          </div>
        )}
        <CardContent className="p-3 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {p.featured && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 gap-0.5" style={{ background: 'rgba(234,179,8,0.15)', color: '#ca8a04', borderColor: 'rgba(234,179,8,0.3)' }}>
                <Star className="w-2.5 h-2.5" /> Featured
              </Badge>
            )}
            {p.custom && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 gap-0.5" style={{ background: 'rgba(239,76,74,0.12)', color: '#ef4c4a', borderColor: 'rgba(239,76,74,0.2)' }}>
                <User className="w-2.5 h-2.5" /> My Style
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">{p.category}</Badge>
          </div>
          <h3 className="text-sm font-semibold leading-snug">{p.title}</h3>
          {p.previewUrl ? (
            <div className="rounded-lg overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.previewUrl} alt={p.title}
                className="w-full h-auto block"
                style={{ maxHeight: '160px', objectFit: 'cover' }}
                loading="lazy" />
            </div>
          ) : (
            <p className="text-xs leading-relaxed line-clamp-3 text-muted-foreground">
              {p.description || p.prompt}
            </p>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4 h-full min-h-0">
      <div className="flex gap-3 items-center shrink-0">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search styles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <p className="text-xs text-muted-foreground shrink-0">
          {filtered.length + filteredCustom.length} styles
          {value && <span className="ml-1" style={{ color: 'var(--primary)' }}>· 1 selected</span>}
        </p>
      </div>

      <Tabs value={category} onValueChange={setCategory} className="shrink-0">
        <TabsList className="flex-wrap h-auto gap-1 justify-start">
          {ALL_CATEGORIES.map((cat) => (
            <TabsTrigger key={cat} value={cat} className="text-xs">
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <ScrollArea className="h-[420px]">
        <div className="pr-4 space-y-5">
          {filteredCustom.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold mb-2 flex items-center gap-1.5 text-muted-foreground">
                <User className="w-3 h-3" /> My Styles
              </p>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filteredCustom.map((p) => <StyleCard key={`c_${p.id}`} p={p} />)}
              </div>
            </div>
          )}

          {filtered.length > 0 && (
            <>
              {filteredCustom.length > 0 && (
                <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">Library</p>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filtered.map((p) => <StyleCard key={`b_${p.id}`} p={p} />)}
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
