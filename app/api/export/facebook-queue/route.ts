import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, writeFileSync } from 'fs'
import path from 'path'
import { auth } from '@/lib/auth'

export const runtime = 'nodejs'

const CSV_PATH = path.join(process.cwd(), 'content/facebook-automation/decodevale_articles.csv')

function csvEscape(value: string): string {
  return '"' + String(value).replace(/"/g, '""') + '"'
}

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

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { title, content, imagePrompt } = body as { title?: string; content?: string; imagePrompt?: string }

  if (!title?.trim() || !content?.trim() || !imagePrompt?.trim()) {
    return NextResponse.json({ error: 'title, content, and imagePrompt are required' }, { status: 400 })
  }

  try {
    const raw = readFileSync(CSV_PATH, 'utf8')
    const dataLines = raw.split('\n').filter(l => l.trim())

    if (dataLines.length === 0) {
      return NextResponse.json({ error: 'CSV file is empty' }, { status: 500 })
    }

    const headers = parseCsvLine(dataLines[0])
    const hasStatus = headers.includes('Status')

    let maxId = 0
    for (let i = 1; i < dataLines.length; i++) {
      const id = parseInt(parseCsvLine(dataLines[i])[0] ?? '', 10)
      if (!isNaN(id) && id > maxId) maxId = id
    }
    const nextId = maxId + 1

    const newRow = [nextId, csvEscape(content), csvEscape(imagePrompt), csvEscape(title), 'pending'].join(',')

    let headerLine: string
    let existingRows: string[]

    if (!hasStatus) {
      // First studio row: extend header and backfill empty Status on existing rows
      headerLine = dataLines[0] + ',Status'
      existingRows = dataLines.slice(1).map(l => l + ',')
    } else {
      headerLine = dataLines[0]
      existingRows = dataLines.slice(1)
    }

    writeFileSync(CSV_PATH, [headerLine, ...existingRows, newRow].join('\n') + '\n', 'utf8')

    // Count pending items for queue position
    const updatedLines = [headerLine, ...existingRows, newRow]
    const updatedHeaders = parseCsvLine(updatedLines[0])
    const statusIdx = updatedHeaders.indexOf('Status')
    let pendingCount = 0
    for (let i = 1; i < updatedLines.length; i++) {
      const cols = parseCsvLine(updatedLines[i])
      if (statusIdx >= 0 && cols[statusIdx]?.trim() === 'pending') pendingCount++
    }

    return NextResponse.json({ ok: true, queuePosition: pendingCount })
  } catch (err) {
    console.error('[POST /api/export/facebook-queue]', err)
    return NextResponse.json({ error: 'Failed to write to queue' }, { status: 500 })
  }
}
