'use client'

import { useState, useRef } from 'react'
import Papa from 'papaparse'
import Header from '@/components/dashboard/Header'
import { StyleLibraryPicker, type LibraryPrompt } from '@/components/ui/StyleLibraryPicker'
import { Upload, Play, Download, Copy, Check, Loader2, FileText, AlertCircle } from 'lucide-react'

type Row = { brief: string; extra?: string }
type Result = { index: number; brief: string; prompt: string }

export default function BatchPage() {
  const [rows, setRows] = useState<Row[]>([])
  const [fileName, setFileName] = useState('')
  const [parseError, setParseError] = useState('')
  const [style, setStyle] = useState<LibraryPrompt | null>(null)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [apiError, setApiError] = useState('')
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFile(file: File) {
    setParseError('')
    setRows([])
    setResults([])
    setProgress(0)
    setFileName(file.name)

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete(result) {
        const headers = result.meta.fields ?? []
        const briefCol = headers.find((h) => h.toLowerCase() === 'brief')
        const extraCol = headers.find((h) => h.toLowerCase() === 'extra')

        if (!briefCol) {
          setParseError('CSV must have a "brief" column.')
          return
        }

        const parsed: Row[] = result.data
          .map((r) => ({ brief: r[briefCol]?.trim() ?? '', extra: extraCol ? r[extraCol]?.trim() : undefined }))
          .filter((r) => r.brief)

        if (parsed.length === 0) {
          setParseError('No valid rows found in CSV.')
          return
        }

        setRows(parsed)
      },
      error(err) {
        setParseError(`Parse error: ${err.message}`)
      },
    })
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  async function process() {
    if (!rows.length || !style) return
    setProcessing(true)
    setApiError('')
    setResults([])
    setProgress(0)

    try {
      const res = await fetch('/api/studio/batch/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rows,
          styleTitle: style.title,
          stylePrompt: style.prompt,
          styleCategory: style.category,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }))
        setApiError(err.error ?? 'Request failed')
        return
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const event = JSON.parse(line)
            if (event.type === 'row_done') {
              setResults((prev) => [...prev, { index: event.index, brief: event.brief, prompt: event.prompt }])
              setProgress(event.index + 1)
            } else if (event.type === 'error') {
              setApiError(event.message)
            }
          } catch {
            // ignore malformed lines
          }
        }
      }
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setProcessing(false)
    }
  }

  function copyPrompt(index: number, text: string) {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 1500)
  }

  function downloadCSV() {
    const csv = Papa.unparse(
      results.map((r) => ({ brief: r.brief, prompt: r.prompt })),
    )
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'batch-prompts.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const total = rows.length
  const pct = total > 0 ? Math.round((progress / total) * 100) : 0

  return (
    <div className="flex flex-col h-full overflow-auto">
      <Header title="Batch Image Prompts" description="Upload a CSV and generate image prompts for every row" />

      <div className="flex-1 px-8 py-8 animate-fade-in">
        <div className="max-w-6xl mx-auto flex flex-col gap-8">

          {/* Step 1 — Upload */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--fg-muted)' }}>
              1 · Upload CSV
            </h2>
            <div
              className="rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-3 py-10 cursor-pointer transition-colors"
              style={{ borderColor: 'var(--border)', background: 'var(--card)' }}
              onDrop={onDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileRef.current?.click()}
            >
              <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={onFileChange} />
              <Upload className="w-8 h-8" style={{ color: 'var(--fg-muted)' }} />
              <div className="text-center">
                <p className="text-sm font-medium" style={{ color: 'var(--fg)' }}>
                  {fileName || 'Drop a CSV file here, or click to browse'}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>
                  Required column: <code>brief</code>. Optional: <code>extra</code>
                </p>
              </div>
              {rows.length > 0 && (
                <span
                  className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full font-medium"
                  style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}
                >
                  <FileText className="w-3.5 h-3.5" />
                  {rows.length} row{rows.length === 1 ? '' : 's'} ready
                </span>
              )}
              {parseError && (
                <p className="text-xs flex items-center gap-1" style={{ color: 'var(--error, #ef4444)' }}>
                  <AlertCircle className="w-3.5 h-3.5" /> {parseError}
                </p>
              )}
            </div>
          </section>

          {/* Step 2 — Style picker */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--fg-muted)' }}>
              2 · Choose Style
            </h2>
            <div className="rounded-2xl p-4" style={{ background: 'var(--card)', border: '1px solid var(--border)', height: '380px', minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
              <StyleLibraryPicker value={style} onChange={setStyle} />
            </div>
          </section>

          {/* Step 3 — Process */}
          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
              3 · Generate
            </h2>

            {apiError && (
              <p className="text-sm flex items-center gap-1.5 px-4 py-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
                <AlertCircle className="w-4 h-4 shrink-0" /> {apiError}
              </p>
            )}

            <div className="flex items-center gap-4">
              <button
                onClick={process}
                disabled={!rows.length || !style || processing}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all disabled:opacity-40"
                style={{ background: 'var(--primary)', color: '#fff' }}
              >
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                {processing ? `Processing ${progress}/${total}…` : 'Process batch'}
              </button>

              {results.length > 0 && (
                <button
                  onClick={downloadCSV}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all"
                  style={{ background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--fg)' }}
                >
                  <Download className="w-4 h-4" /> Download CSV
                </button>
              )}
            </div>

            {(processing || results.length > 0) && total > 0 && (
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs" style={{ color: 'var(--fg-muted)' }}>
                  <span>{progress} / {total} completed</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-2)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, background: 'var(--primary)' }}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Results table */}
          {results.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--fg-muted)' }}>
                Results
              </h2>
              <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: 'var(--bg-2)', borderBottom: '1px solid var(--border)' }}>
                      <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider w-12" style={{ color: 'var(--fg-muted)' }}>#</th>
                      <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider w-1/4" style={{ color: 'var(--fg-muted)' }}>Brief</th>
                      <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Generated Prompt</th>
                      <th className="px-4 py-3 w-16" />
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => (
                      <tr key={r.index} style={{ borderBottom: '1px solid var(--border)', background: 'var(--card)' }}>
                        <td className="px-4 py-3 text-xs" style={{ color: 'var(--fg-muted)' }}>{r.index + 1}</td>
                        <td className="px-4 py-3" style={{ color: 'var(--fg)' }}>
                          <span className="line-clamp-2 text-xs">{r.brief}</span>
                        </td>
                        <td className="px-4 py-3" style={{ color: 'var(--fg)' }}>
                          <span className="text-xs leading-relaxed line-clamp-3">{r.prompt}</span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => copyPrompt(r.index, r.prompt)}
                            className="p-2 rounded-lg transition-colors"
                            style={{ color: copiedIndex === r.index ? 'var(--primary)' : 'var(--fg-muted)', background: 'var(--bg-2)' }}
                            title="Copy prompt"
                          >
                            {copiedIndex === r.index ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
