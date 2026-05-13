'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Header from '@/components/dashboard/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Key, Cpu, Save, Eye, EyeOff, Check, Loader2, Wifi, WifiOff, Sparkles, Languages, ShieldCheck, Zap, Copy } from 'lucide-react'

interface UserSettings {
  openaiApiKey: string
  deepseekApiKey: string
  anthropicApiKey: string
  geminiApiKey: string
  ollamaBaseUrl: string
  ollamaModel: string
  useLocalModel: boolean
  defaultModel: string
}

type Status = 'idle' | 'ok' | 'error'

export default function SettingsClient() {
  const [settings, setSettings] = useState<UserSettings>({
    openaiApiKey: '',
    deepseekApiKey: '',
    anthropicApiKey: '',
    geminiApiKey: '',
    ollamaBaseUrl: 'http://localhost:11434',
    ollamaModel: '',
    useLocalModel: false,
    defaultModel: 'gpt-4o-mini',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [shown, setShown] = useState<Record<string, boolean>>({})
  const [testing, setTesting] = useState<Record<string, boolean>>({})
  const [status, setStatus] = useState<Record<string, Status>>({})
  const [ollamaModels, setOllamaModels] = useState<string[]>([])
  const [webhookUrl, setWebhookUrl] = useState('')
  const [webhookSecret, setWebhookSecret] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((d) => {
        setSettings({
          openaiApiKey: d.openaiApiKey ?? '',
          deepseekApiKey: d.deepseekApiKey ?? '',
          anthropicApiKey: d.anthropicApiKey ?? '',
          geminiApiKey: d.geminiApiKey ?? '',
          ollamaBaseUrl: d.ollamaBaseUrl ?? 'http://localhost:11434',
          ollamaModel: d.ollamaModel ?? '',
          useLocalModel: !!d.useLocalModel,
          defaultModel: d.defaultModel ?? 'gpt-4o-mini',
        })
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    setWebhookUrl(window.location.origin + '/api/webhooks/generate')
    fetch('/api/settings/webhook-info')
      .then((r) => r.json())
      .then((d) => setWebhookSecret(d.webhookSecret ?? null))
      .catch(() => {})
  }, [])

  function copyText(text: string, field: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(field)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  async function save() {
    setSaving(true)
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      toast.success('Settings saved')
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  async function testKey(provider: 'openai' | 'deepseek' | 'anthropic' | 'gemini') {
    const keyMap = {
      openai: settings.openaiApiKey,
      deepseek: settings.deepseekApiKey,
      anthropic: settings.anthropicApiKey,
      gemini: settings.geminiApiKey,
    }
    const apiKey = keyMap[provider]
    if (!apiKey) return
    setTesting((s) => ({ ...s, [provider]: true }))
    setStatus((s) => ({ ...s, [provider]: 'idle' }))
    try {
      const res = await fetch(`/api/settings/test-${provider}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey }),
      })
      setStatus((s) => ({ ...s, [provider]: res.ok ? 'ok' : 'error' }))
    } catch {
      setStatus((s) => ({ ...s, [provider]: 'error' }))
    }
    setTesting((s) => ({ ...s, [provider]: false }))
  }

  async function testOllama() {
    setTesting((s) => ({ ...s, ollama: true }))
    setStatus((s) => ({ ...s, ollama: 'idle' }))
    try {
      const res = await fetch('/api/settings/ollama-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseUrl: settings.ollamaBaseUrl }),
      })
      const d = await res.json()
      if (d.models?.length > 0) {
        setOllamaModels(d.models)
        setStatus((s) => ({ ...s, ollama: 'ok' }))
      } else {
        setStatus((s) => ({ ...s, ollama: 'error' }))
      }
    } catch {
      setStatus((s) => ({ ...s, ollama: 'error' }))
    }
    setTesting((s) => ({ ...s, ollama: false }))
  }

  if (loading) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        <Header title="Settings" />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--primary)' }} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-auto">
      <Header title="Settings" description="Configure your AI providers and preferences" />
      <div className="flex-1 p-8 animate-fade-in">
        <div className="max-w-2xl space-y-6">
          <Section icon={Sparkles} title="OpenAI" subtitle="Image/video prompt engineering" iconColor="var(--primary)" iconBg="var(--primary-glow)">
            <ApiKeyField
              label="API Key"
              placeholder="sk-…"
              value={settings.openaiApiKey}
              onChange={(v) => setSettings({ ...settings, openaiApiKey: v })}
              shown={!!shown.openai}
              toggle={() => setShown((s) => ({ ...s, openai: !s.openai }))}
              onTest={() => testKey('openai')}
              testing={!!testing.openai}
              status={status.openai ?? 'idle'}
            />

            <div className="space-y-1.5 mt-4">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Default Model
              </Label>
              <select
                value={settings.defaultModel}
                onChange={(e) => setSettings({ ...settings, defaultModel: e.target.value })}
                className="w-full px-3 py-3 rounded-xl text-sm"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
              >
                <option value="gpt-4o-mini" style={{ background: 'var(--bg-2)' }}>GPT-4o Mini (Fast, Affordable)</option>
                <option value="gpt-4o" style={{ background: 'var(--bg-2)' }}>GPT-4o (Best Quality)</option>
                <option value="gpt-4-turbo" style={{ background: 'var(--bg-2)' }}>GPT-4 Turbo</option>
              </select>
            </div>
          </Section>

          <Section icon={Languages} title="DeepSeek" subtitle="Translation & multilingual rewriting" iconColor="#3b82f6" iconBg="rgba(59,130,246,0.12)">
            <ApiKeyField
              label="API Key"
              placeholder="sk-…"
              value={settings.deepseekApiKey}
              onChange={(v) => setSettings({ ...settings, deepseekApiKey: v })}
              shown={!!shown.deepseek}
              toggle={() => setShown((s) => ({ ...s, deepseek: !s.deepseek }))}
              onTest={() => testKey('deepseek')}
              testing={!!testing.deepseek}
              status={status.deepseek ?? 'idle'}
            />
            <p className="mt-3 text-xs text-muted-foreground">
              Get a key at <span style={{ color: 'var(--primary)' }}>platform.deepseek.com</span>
            </p>
          </Section>

          <Section icon={Key} title="Anthropic (Claude)" subtitle="Reserved for video storyboarding" iconColor="#d97706" iconBg="rgba(217,119,6,0.12)">
            <ApiKeyField
              label="API Key"
              placeholder="sk-ant-…"
              value={settings.anthropicApiKey}
              onChange={(v) => setSettings({ ...settings, anthropicApiKey: v })}
              shown={!!shown.anthropic}
              toggle={() => setShown((s) => ({ ...s, anthropic: !s.anthropic }))}
              onTest={() => testKey('anthropic')}
              testing={!!testing.anthropic}
              status={status.anthropic ?? 'idle'}
            />
            <p className="mt-3 text-xs text-muted-foreground">
              Get a key at <span style={{ color: 'var(--primary)' }}>console.anthropic.com</span>
            </p>
          </Section>

          <Section icon={ShieldCheck} title="Google Gemini" subtitle="Background fact-check (Gemini 2.5 Flash-Lite, web-grounded, temp 0.0)" iconColor="#22c55e" iconBg="rgba(34,197,94,0.12)">
            <ApiKeyField
              label="API Key"
              placeholder="AIza…"
              value={settings.geminiApiKey}
              onChange={(v) => setSettings({ ...settings, geminiApiKey: v })}
              shown={!!shown.gemini}
              toggle={() => setShown((s) => ({ ...s, gemini: !s.gemini }))}
              onTest={() => testKey('gemini')}
              testing={!!testing.gemini}
              status={status.gemini ?? 'idle'}
            />
            <p className="mt-3 text-xs text-muted-foreground">
              Used silently after each generation to verify factual accuracy via Google Search. Get a key at{' '}
              <span style={{ color: 'var(--primary)' }}>aistudio.google.com/apikey</span>
            </p>
          </Section>

          <Section icon={Cpu} title="Ollama (Local AI)" subtitle="Optional local model backend" iconColor="var(--success)" iconBg="rgba(16,185,129,0.12)">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Base URL
              </Label>
              <div className="flex gap-2">
                <Input
                  value={settings.ollamaBaseUrl}
                  onChange={(e) => setSettings({ ...settings, ollamaBaseUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                  className="flex-1"
                />
                <Button variant="outline" onClick={testOllama} disabled={!!testing.ollama}>
                  {testing.ollama ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Test'}
                </Button>
              </div>
              <StatusBadge status={status.ollama ?? 'idle'} okMsg={`Connected · ${ollamaModels.length} model(s)`} errMsg="Cannot connect" />
            </div>

            {ollamaModels.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">Available Models</p>
                <div className="flex flex-wrap gap-2">
                  {ollamaModels.map((m) => (
                    <Badge key={m} variant="outline" className="text-xs"
                      style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--success)', borderColor: 'rgba(16,185,129,0.2)' }}>
                      {m}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Local Model
              </Label>
              {ollamaModels.length > 0 ? (
                <select
                  value={settings.ollamaModel}
                  onChange={(e) => setSettings({ ...settings, ollamaModel: e.target.value })}
                  className="w-full px-3 py-3 rounded-xl text-sm"
                  style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
                >
                  <option value="" style={{ background: 'var(--bg-2)' }}>Select a model…</option>
                  {ollamaModels.map((m) => (
                    <option key={m} value={m} style={{ background: 'var(--bg-2)' }}>{m}</option>
                  ))}
                </select>
              ) : (
                <Input
                  value={settings.ollamaModel}
                  onChange={(e) => setSettings({ ...settings, ollamaModel: e.target.value })}
                  placeholder="e.g. gemma4:e4b-it-q4_K_M"
                />
              )}
              <p className="text-xs mt-1 text-muted-foreground">
                Click <em>Test</em> above to load installed models, then pick one.
              </p>
            </div>

            <div className="mt-5 rounded-xl p-4" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
              <div className="flex items-start gap-3">
                <Switch
                  checked={settings.useLocalModel}
                  onCheckedChange={(v) => setSettings({ ...settings, useLocalModel: v })}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="text-sm font-semibold">Use local model where safe</div>
                  <p className="text-xs mt-1 leading-relaxed text-muted-foreground">
                    When ON, the local model handles <strong>fictionalization</strong> and <strong>image-prompt generation</strong> (saves DeepSeek + OpenAI tokens). Story rewriting, video storyboarding, and fact-checking always stay on paid APIs. Default: <strong>OFF</strong> — paid APIs handle every workflow.
                  </p>
                </div>
              </div>
            </div>
          </Section>

          <Section icon={Zap} title="Webhooks" subtitle="Trigger generation jobs from n8n or any HTTP client" iconColor="#8b5cf6" iconBg="rgba(139,92,246,0.12)">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Endpoint URL
              </Label>
              <div className="flex gap-2">
                <code className="flex-1 px-4 py-3 rounded-xl text-xs font-mono overflow-hidden text-ellipsis whitespace-nowrap"
                  style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}>
                  {webhookUrl || 'Loading…'}
                </code>
                <Button variant="outline" size="icon" onClick={() => copyText(webhookUrl, 'url')} disabled={!webhookUrl}>
                  {copied === 'url' ? <Check className="w-4 h-4" style={{ color: 'var(--success)' }} /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                WEBHOOK_SECRET
              </Label>
              {webhookSecret ? (
                <div className="flex gap-2">
                  <code className="flex-1 px-4 py-3 rounded-xl text-xs font-mono overflow-hidden text-ellipsis whitespace-nowrap"
                    style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}>
                    {shown.webhookSecret ? webhookSecret : '••••••••••••••••'}
                  </code>
                  <Button variant="ghost" size="icon" type="button" onClick={() => setShown((s) => ({ ...s, webhookSecret: !s.webhookSecret }))}>
                    {shown.webhookSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => copyText(webhookSecret, 'secret')}>
                    {copied === 'secret' ? <Check className="w-4 h-4" style={{ color: 'var(--success)' }} /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              ) : (
                <p className="text-xs px-1 text-muted-foreground">
                  Add <code className="text-foreground">WEBHOOK_SECRET=your_secret_here</code> to{' '}
                  <code className="text-foreground">.env.local</code> and restart the server.
                </p>
              )}
            </div>

            <div className="mt-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Example Requests
              </p>
              <pre className="text-xs p-4 rounded-xl overflow-x-auto leading-relaxed"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}>
{`curl -X POST ${webhookUrl || '<endpoint>'} \\
  -H "Authorization: Bearer $WEBHOOK_SECRET" \\
  -H "Content-Type: application/json" \\
  -d '{
    "type": "image_prompt",
    "brief": "A luxury perfume bottle on marble",
    "styleTitle": "Cinematic",
    "styleCategory": "Photography",
    "stylePrompt": "High-contrast cinematic lighting..."
  }'`}
              </pre>
              <pre className="text-xs p-4 rounded-xl overflow-x-auto leading-relaxed"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}>
{`curl -X POST ${webhookUrl || '<endpoint>'} \\
  -H "Authorization: Bearer $WEBHOOK_SECRET" \\
  -H "Content-Type: application/json" \\
  -d '{
    "type": "rewrite",
    "content": "Original article text...",
    "language": "en",
    "intensity": "moderate"
  }'`}
              </pre>
            </div>
          </Section>

          <Button
            onClick={save}
            disabled={saving}
            style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))', boxShadow: '0 4px 20px var(--primary-glow)' }}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  subtitle,
  iconColor,
  iconBg,
  children,
}: {
  icon: React.ElementType
  title: string
  subtitle?: string
  iconColor: string
  iconBg: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl p-6 card-glow" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: iconBg, color: iconColor }}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <h2 className="font-semibold">{title}</h2>
          {subtitle && <p className="text-xs mt-0.5 text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  )
}

function ApiKeyField({
  label,
  placeholder,
  value,
  onChange,
  shown,
  toggle,
  onTest,
  testing,
  status,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  shown: boolean
  toggle: () => void
  onTest: () => void
  testing: boolean
  status: Status
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </Label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            type={shown ? 'text' : 'password'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="pr-11"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggle}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
          >
            {shown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onTest}
          disabled={!value || testing}
          className="px-4"
        >
          {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Test'}
        </Button>
      </div>
      <StatusBadge status={status} okMsg="Connected" errMsg="Invalid key" />
    </div>
  )
}

function StatusBadge({ status, okMsg, errMsg }: { status: Status; okMsg: string; errMsg: string }) {
  if (status === 'idle') return null
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="flex items-center gap-1.5 mt-1.5"
    >
      {status === 'ok' ? (
        <Badge variant="default" className="bg-success/15 text-success border-success/20">
          <Wifi className="w-3.5 h-3.5 mr-1" /> {okMsg}
        </Badge>
      ) : (
        <Badge variant="destructive">
          <WifiOff className="w-3.5 h-3.5 mr-1" /> {errMsg}
        </Badge>
      )}
    </motion.div>
  )
}
