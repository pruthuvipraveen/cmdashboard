import { readFileSync } from 'fs'
import path from 'path'
import Header from '@/components/dashboard/Header'
import { CheckCircle2, Clock, MinusCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

const CSV_PATH = path.join(process.cwd(), 'content/facebook-automation/decodevale_articles.csv')

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; continue }
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current)
  return result
}

type QueueItem = {
  id: string
  title: string
  status: 'pending' | 'posted' | 'imported'
  imagePrompt: string
}

function readQueue(): QueueItem[] {
  try {
    const raw = readFileSync(CSV_PATH, 'utf8')
    const lines = raw.split('\n').filter(l => l.trim())
    if (lines.length < 2) return []

    const headers = parseCsvLine(lines[0])
    const postIdIdx = headers.indexOf('PostID')
    const contentIdx = headers.indexOf('PostContent')
    const imageIdx = headers.indexOf('ImagePrompt')
    const categoryIdx = headers.indexOf('Category')
    const statusIdx = headers.indexOf('Status')

    return lines.slice(1).map(line => {
      const cols = parseCsvLine(line)
      const id = cols[postIdIdx] ?? ''
      const category = cols[categoryIdx] ?? ''
      const content = cols[contentIdx] ?? ''
      const imagePrompt = cols[imageIdx] ?? ''
      const rawStatus = statusIdx >= 0 ? (cols[statusIdx] ?? '').trim() : ''
      const status: QueueItem['status'] =
        rawStatus === 'pending' ? 'pending'
        : rawStatus === 'posted' ? 'posted'
        : 'imported'

      return {
        id,
        title: category.trim() || content.slice(0, 80),
        status,
        imagePrompt: imagePrompt.slice(0, 140),
      }
    })
  } catch {
    return []
  }
}

function StatusBadge({ status }: { status: QueueItem['status'] }) {
  const cfg = {
    pending: { label: 'Pending', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', Icon: Clock },
    posted:  { label: 'Posted',  color: '#10b981', bg: 'rgba(16,185,129,0.12)', Icon: CheckCircle2 },
    imported:{ label: 'Imported',color: 'var(--fg-muted)', bg: 'var(--bg-2)',   Icon: MinusCircle },
  }[status]
  const { Icon } = cfg
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap"
      style={{ background: cfg.bg, color: cfg.color }}
    >
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  )
}

export default function FbQueuePage() {
  const items = readQueue()
  const pending = items.filter(i => i.status === 'pending').length
  const posted  = items.filter(i => i.status === 'posted').length

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header
        title="Facebook Queue"
        description={`${items.length} total · ${pending} pending · ${posted} posted`}
      />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>
                No items yet. Generate content and click &ldquo;Add to FB Queue&rdquo;.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: 'var(--bg-2)', borderBottom: '1px solid var(--border)' }}>
                    {['#', 'Title / Category', 'Status', 'Image Prompt Preview'].map(col => (
                      <th key={col}
                        className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--fg-subtle)' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={`${item.id}-${i}`}
                      style={{
                        background: i % 2 === 0 ? 'var(--card)' : 'var(--bg)',
                        borderBottom: i < items.length - 1 ? '1px solid var(--border)' : undefined,
                      }}>
                      <td className="px-5 py-3 font-mono text-xs shrink-0" style={{ color: 'var(--fg-muted)' }}>
                        {item.id}
                      </td>
                      <td className="px-5 py-3 max-w-xs">
                        <span className="line-clamp-2 font-medium" style={{ color: 'var(--fg)' }}>
                          {item.title || '—'}
                        </span>
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-5 py-3 max-w-sm">
                        <span className="line-clamp-2 text-xs" style={{ color: 'var(--fg-muted)' }}>
                          {item.imagePrompt || '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
