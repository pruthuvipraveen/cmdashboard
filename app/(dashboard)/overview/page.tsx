import { auth } from '@/lib/auth'
import { db, initDb } from '@/lib/db'
import { generatedContent, contentSamples, brands } from '@/lib/db/schema'
import { and, eq, desc, count, sum, sql } from 'drizzle-orm'
import Header from '@/components/dashboard/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  BookOpen, Image as ImageIcon, Video, Database,
  TrendingUp, Clock, Zap, DollarSign, Layers,
} from 'lucide-react'

// ── Cost lookup (USD per 1 000 tokens, blended input+output estimate) ──────
const COST_PER_1K: Record<string, number> = {
  'gpt-4o':           0.0100,   // $10 / 1M
  'gpt-4o-mini':      0.000375, // $0.375 / 1M
  'deepseek-chat':    0.00014,  // $0.14 / 1M
  'anthropic':        0.009,    // ~$9 / 1M blended
  'claude':           0.009,
  'ollama':           0,
}

function modelCost(model: string | null, tokens: number): number {
  if (!model || !tokens) return 0
  const key = Object.keys(COST_PER_1K).find((k) => model.toLowerCase().includes(k)) ?? ''
  return ((COST_PER_1K[key] ?? 0.005) * tokens) / 1000
}

const WORKFLOW_META: Record<string, { label: string; color: string; bg: string }> = {
  image_prompt:    { label: 'Image',        color: '#ef4c4a', bg: 'rgba(239,76,74,0.12)' },
  video_storyboard:{ label: 'Video',        color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  content_rewrite: { label: 'Content',      color: '#f48257', bg: 'rgba(244,130,87,0.12)' },
  rewrite:         { label: 'Rewrite',      color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  brainstorm:      { label: 'Brainstorm',   color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
  story:           { label: 'Story',        color: '#06b6d4', bg: 'rgba(6,182,212,0.12)' },
  video_prompt:    { label: 'Video Prompt', color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
}

function formatCost(usd: number) {
  if (usd === 0) return '$0.00'
  if (usd < 0.001) return `$${(usd * 1000).toFixed(3)}m`
  return `$${usd.toFixed(4)}`
}

function formatTokens(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}

function formatDate(d: Date | null) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default async function OverviewPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  initDb()
  const userId = parseInt(session.user.id)
  const isAdmin = session.user.role === 'admin'

  // ── Totals ────────────────────────────────────────────────────────────────
  const [totalRow] = await db
    .select({ count: count(), tokens: sum(generatedContent.tokensUsed) })
    .from(generatedContent)
    .where(isAdmin ? undefined : eq(generatedContent.userId, userId))

  const [samplesRow] = await db
    .select({ count: count() })
    .from(contentSamples)

  // ── Per-brand × per-type breakdown ────────────────────────────────────────
  const rawStats = await db
    .select({
      brandId:    generatedContent.brandId,
      type:       generatedContent.type,
      model:      generatedContent.model,
      genCount:   count(),
      tokenSum:   sum(generatedContent.tokensUsed),
    })
    .from(generatedContent)
    .where(isAdmin ? undefined : eq(generatedContent.userId, userId))
    .groupBy(generatedContent.brandId, generatedContent.type, generatedContent.model)

  // ── All brands ────────────────────────────────────────────────────────────
  const allBrands = await db.select().from(brands)

  // ── Recent activity ───────────────────────────────────────────────────────
  const recent = await db
    .select()
    .from(generatedContent)
    .where(isAdmin ? undefined : eq(generatedContent.userId, userId))
    .orderBy(desc(generatedContent.createdAt))
    .limit(8)

  // ── Aggregate per brand ───────────────────────────────────────────────────
  type BrandStat = {
    brand: typeof allBrands[0] | null
    total: number
    tokens: number
    cost: number
    byType: Record<string, number>
  }

  // Group by brandId
  const brandMap = new Map<number | null, BrandStat>()

  for (const row of rawStats) {
    const key = row.brandId ?? null
    if (!brandMap.has(key)) {
      const brand = key !== null ? (allBrands.find((b) => b.id === key) ?? null) : null
      brandMap.set(key, { brand, total: 0, tokens: 0, cost: 0, byType: {} })
    }
    const entry = brandMap.get(key)!
    const cnt = Number(row.genCount)
    const tok = Number(row.tokenSum ?? 0)
    entry.total += cnt
    entry.tokens += tok
    entry.cost += modelCost(row.model, tok)
    entry.byType[row.type] = (entry.byType[row.type] ?? 0) + cnt
  }

  // Sort: named brands first (by total desc), then "No brand"
  const brandStats: BrandStat[] = [
    ...[...brandMap.entries()]
      .filter(([k]) => k !== null)
      .map(([, v]) => v)
      .sort((a, b) => b.total - a.total),
    ...(brandMap.has(null) ? [brandMap.get(null)!] : []),
  ]

  const totalCost = brandStats.reduce((s, b) => s + b.cost, 0)
  const totalTokens = Number(totalRow.tokens ?? 0)

  return (
    <div className="flex flex-col h-full overflow-auto">
      <Header
        title="Overview"
        description="Generation stats, token usage, and estimated costs across all brands"
      />

      <div className="flex-1 p-8 space-y-10 animate-fade-in max-w-6xl mx-auto w-full">

        {/* ── Top-level summary ──────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Generated', value: totalRow.count, icon: TrendingUp, color: 'var(--primary)', bg: 'var(--primary-glow)' },
            { label: 'Sample Content', value: samplesRow.count, icon: Database, color: 'var(--accent)', bg: 'var(--accent-glow)' },
            { label: 'Total Tokens', value: formatTokens(totalTokens), icon: Zap, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
            { label: 'Est. Total Cost', value: formatCost(totalCost), icon: DollarSign, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label} className="card-glow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: bg, color }}>
                  <Icon className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Per-brand breakdown ────────────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-2 mb-5">
            <Layers className="w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
            <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
              Brand Breakdown
            </h2>
          </div>

          {brandStats.length === 0 ? (
            <Card>
              <CardContent className="p-10 text-center text-sm text-muted-foreground">
                No generation data yet. Start creating content to see brand stats here.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {brandStats.map((stat, i) => {
                const brandColor = stat.brand?.color ?? '#888'
                const brandName = stat.brand?.name ?? 'No brand'
                const pct = totalRow.count > 0 ? Math.round((stat.total / totalRow.count) * 100) : 0
                const typeEntries = Object.entries(stat.byType).sort(([, a], [, b]) => b - a)

                return (
                  <Card key={i} className="overflow-hidden">
                    <CardContent className="p-0">
                      {/* Brand header row */}
                      <div className="flex items-center gap-4 px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ background: brandColor }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: 'var(--fg)' }}>{brandName}</p>
                          {stat.brand?.description && (
                            <p className="text-xs truncate mt-0.5" style={{ color: 'var(--fg-subtle)' }}>{stat.brand.description}</p>
                          )}
                        </div>
                        {/* Summary pills */}
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <p className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>Generations</p>
                            <p className="text-lg font-bold" style={{ color: 'var(--fg)' }}>{stat.total}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>Tokens</p>
                            <p className="text-lg font-bold" style={{ color: '#f59e0b' }}>{formatTokens(stat.tokens)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>Est. Cost</p>
                            <p className="text-lg font-bold" style={{ color: '#10b981' }}>{formatCost(stat.cost)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>Share</p>
                            <p className="text-lg font-bold" style={{ color: 'var(--fg)' }}>{pct}%</p>
                          </div>
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="h-1 w-full" style={{ background: 'var(--border)' }}>
                        <div
                          className="h-1 transition-all"
                          style={{ width: `${pct}%`, background: brandColor }}
                        />
                      </div>

                      {/* Workflow breakdown */}
                      <div className="px-5 py-4">
                        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--fg-subtle)' }}>
                          By Workflow
                        </p>
                        {typeEntries.length === 0 ? (
                          <p className="text-xs text-muted-foreground italic">No data</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {typeEntries.map(([type, cnt]) => {
                              const meta = WORKFLOW_META[type] ?? { label: type, color: '#888', bg: 'rgba(136,136,136,0.1)' }
                              const typePct = stat.total > 0 ? Math.round((cnt / stat.total) * 100) : 0
                              return (
                                <div
                                  key={type}
                                  className="flex items-center gap-2 px-3 py-2 rounded-xl"
                                  style={{ background: meta.bg, border: `1px solid ${meta.color}30` }}
                                >
                                  <span className="text-xs font-semibold" style={{ color: meta.color }}>{meta.label}</span>
                                  <span className="text-sm font-bold" style={{ color: 'var(--fg)' }}>{cnt}</span>
                                  <span className="text-[10px]" style={{ color: 'var(--fg-subtle)' }}>{typePct}%</span>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        {/* ── Recent activity ────────────────────────────────────────────── */}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--fg-muted)' }}>
            Recent Activity
          </h2>
          {recent.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                  <Clock className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium mb-1">No content yet</p>
                <p className="text-sm text-muted-foreground">Start generating content to see your history here</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                {recent.map((item, i) => {
                  const meta = WORKFLOW_META[item.type] ?? { label: item.type, color: 'var(--primary)', bg: 'var(--primary-glow)' }
                  const brand = allBrands.find((b) => b.id === item.brandId)
                  const tokens = item.tokensUsed ?? 0
                  return (
                    <div key={item.id}
                      className="flex items-center gap-4 px-5 py-4"
                      style={{ borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: meta.bg, color: meta.color }}>
                        {item.type.includes('video') ? <Video className="w-4 h-4" /> : item.type === 'image_prompt' ? <ImageIcon className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.title}</p>
                        <p className="text-xs mt-0.5 text-muted-foreground">
                          {item.model}
                          {brand && <> · <span style={{ color: brand.color }}>●</span> {brand.name}</>}
                          {' · '}{formatDate(item.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {tokens > 0 && (
                          <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>
                            {formatTokens(tokens)} tok
                          </span>
                        )}
                        <Badge variant="secondary" className="capitalize text-[11px]">
                          {meta.label}
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          )}
        </div>

      </div>
    </div>
  )
}
