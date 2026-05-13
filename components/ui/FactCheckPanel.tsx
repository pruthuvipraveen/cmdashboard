'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ShieldCheck, ShieldAlert, Sparkles, Loader2, Wand2,
  AlertTriangle, Check, X,
} from 'lucide-react'
import type { LanguageCode } from '@/lib/languages'

type Verdict = 'pass' | 'fail' | 'fictional'
type Phase = 'idle' | 'checking' | 'verdict' | 'converting' | 'converted' | 'error'

export type FactCheckPanelProps = {
  triggerCheck: boolean
  sourceText: string
  language?: LanguageCode
  context?: string
  applyLabel?: string
  onApplyFictional?: (text: string) => void
}

export function FactCheckPanel({
  triggerCheck, sourceText, language, context, applyLabel, onApplyFictional,
}: FactCheckPanelProps) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [summary, setSummary] = useState('')
  const [issues, setIssues] = useState<string[]>([])
  const [error, setError] = useState('')
  const [fictional, setFictional] = useState('')
  const [dismissed, setDismissed] = useState(false)
  const checkedKeyRef = useRef<string | null>(null)

  useEffect(() => {
    if (!triggerCheck || dismissed) return
    if (!sourceText.trim()) return
    const key = sourceText.trim().slice(0, 200) + '|' + (context ?? '')
    if (checkedKeyRef.current === key) return
    checkedKeyRef.current = key

    let cancelled = false
    setPhase('checking')
    setVerdict(null)
    setSummary('')
    setIssues([])
    setError('')

    fetch('/api/studio/fact-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: sourceText, context }),
    })
      .then(async (r) => {
        if (cancelled) return
        const data = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(data.error ?? `Fact-check failed (${r.status})`)
        setVerdict(data.verdict)
        setSummary(typeof data.summary === 'string' ? data.summary : '')
        setIssues(Array.isArray(data.issues) ? data.issues : [])
        setPhase('verdict')
      })
      .catch((e) => {
        if (cancelled) return
        setError((e as Error).message)
        setPhase('error')
      })

    return () => {
      cancelled = true
    }
  }, [triggerCheck, sourceText, context, dismissed])

  async function convert() {
    setPhase('converting')
    setFictional('')
    try {
      const res = await fetch('/api/studio/fictionalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: sourceText, language, issues }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? `Conversion failed (${res.status})`)
      }
      const reader = res.body?.getReader()
      if (!reader) throw new Error('No response body')
      const decoder = new TextDecoder()
      let full = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value, { stream: true })
        setFictional(full)
      }
      setPhase('converted')
    } catch (e) {
      setError((e as Error).message)
      setPhase('error')
    }
  }

  function dismiss() {
    setDismissed(true)
  }

  if (dismissed || phase === 'idle') return null

  if (phase === 'checking') {
    return (
      <div
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
        style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        Background fact-check (Gemini 2.5 Flash-Lite)…
      </div>
    )
  }

  if (phase === 'error') {
    return (
      <div
        className="flex items-start gap-2 px-3 py-2 rounded-lg text-xs"
        style={{ background: 'rgba(239,68,68,0.08)', color: 'var(--danger)' }}
      >
        <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <span className="flex-1">Fact-check error: {error}</span>
        <button onClick={dismiss} aria-label="Dismiss">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    )
  }

  if (phase === 'verdict' && verdict === 'pass') {
    return (
      <Badge
        icon={ShieldCheck}
        text="Verified — no factual issues found"
        color="var(--success)"
        bg="rgba(16,185,129,0.12)"
      />
    )
  }

  if (phase === 'verdict' && verdict === 'fictional') {
    return (
      <Badge
        icon={Sparkles}
        text="Fictional content — fact-check skipped"
        color="var(--accent)"
        bg="var(--accent-glow)"
      />
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--card)', border: '1px solid rgba(239,68,68,0.35)' }}
    >
      <div className="px-5 py-4 flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'rgba(239,68,68,0.12)', color: 'var(--danger)' }}
        >
          <ShieldAlert className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>
              Possible accuracy issues found
            </h3>
            <button
              onClick={dismiss}
              className="p-1 rounded hover:opacity-70"
              style={{ color: 'var(--fg-muted)' }}
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {summary && (
            <p className="text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>
              {summary}
            </p>
          )}
          {issues.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {issues.map((iss, i) => (
                <li
                  key={i}
                  className="text-xs flex items-start gap-2"
                  style={{ color: 'var(--fg)' }}
                >
                  <span
                    className="w-1 h-1 mt-1.5 rounded-full shrink-0"
                    style={{ background: 'var(--danger)' }}
                  />
                  {iss}
                </li>
              ))}
            </ul>
          )}

          {phase === 'verdict' && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={convert}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all"
                style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
              >
                <Wand2 className="w-3.5 h-3.5" /> Convert to fictional version
              </button>
              <button
                onClick={dismiss}
                className="px-4 py-2 rounded-xl text-xs font-medium"
                style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}
              >
                Keep as-is
              </button>
            </div>
          )}

          {phase === 'converting' && (
            <div className="mt-4">
              <div className="flex items-center gap-2 text-xs mb-2" style={{ color: 'var(--fg-muted)' }}>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> DeepSeek is rewriting as fiction…
              </div>
              <pre
                className="text-xs whitespace-pre-wrap font-sans leading-relaxed p-3 rounded-lg"
                style={{ background: 'var(--bg-2)', color: 'var(--fg)', maxHeight: 220, overflowY: 'auto' }}
              >
                {fictional}
              </pre>
            </div>
          )}

          {phase === 'converted' && (
            <div className="mt-4">
              <p className="text-xs mb-2" style={{ color: 'var(--fg-muted)' }}>
                Fictional rewrite ready:
              </p>
              <pre
                className="text-xs whitespace-pre-wrap font-sans leading-relaxed p-3 rounded-lg"
                style={{ background: 'var(--bg-2)', color: 'var(--fg)', maxHeight: 280, overflowY: 'auto' }}
              >
                {fictional}
              </pre>
              <div className="mt-3 flex flex-wrap gap-2">
                {onApplyFictional && (
                  <button
                    onClick={() => {
                      onApplyFictional(fictional)
                      dismiss()
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white"
                    style={{ background: 'var(--success)' }}
                  >
                    <Check className="w-3.5 h-3.5" /> {applyLabel ?? 'Use this version'}
                  </button>
                )}
                <button
                  onClick={dismiss}
                  className="px-4 py-2 rounded-xl text-xs font-medium"
                  style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}
                >
                  Discard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function Badge({
  icon: Icon, text, color, bg,
}: { icon: React.ElementType; text: string; color: string; bg: string }) {
  return (
    <div
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
      style={{ background: bg, color }}
    >
      <Icon className="w-3.5 h-3.5" />
      {text}
    </div>
  )
}
