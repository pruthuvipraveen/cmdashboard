'use client'

import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, X, Save, Palette, Loader2, Lock } from 'lucide-react'
import { toast } from 'sonner'
import Header from '@/components/dashboard/Header'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useSession } from 'next-auth/react'
import { useBrand } from '@/components/brand/useBrand'
import type { Brand } from '@/components/brand/BrandContext'
import { LANGUAGES } from '@/lib/languages'

type Member = {
  id: number
  name: string
  email: string
  role: string
}

type FormState = {
  name: string
  description: string
  color: string
  tone: string
  audience: string
  brandDos: string
  brandDonts: string
  defaultLanguage: string
  defaultImageStyleId: string
  defaultVideoStyleId: string
}

const EMPTY_FORM: FormState = {
  name: '',
  description: '',
  color: '#ef4c4a',
  tone: '',
  audience: '',
  brandDos: '',
  brandDonts: '',
  defaultLanguage: 'en',
  defaultImageStyleId: '',
  defaultVideoStyleId: '',
}

function brandToForm(b: Brand): FormState {
  return {
    name: b.name,
    description: b.description ?? '',
    color: b.color ?? '#ef4c4a',
    tone: b.tone ?? '',
    audience: b.audience ?? '',
    brandDos: b.brandDos ?? '',
    brandDonts: b.brandDonts ?? '',
    defaultLanguage: b.defaultLanguage ?? 'en',
    defaultImageStyleId: b.defaultImageStyleId ?? '',
    defaultVideoStyleId: b.defaultVideoStyleId ?? '',
  }
}

export default function BrandsClient() {
  const { brands, refresh, loading } = useBrand()
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'admin'
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [members, setMembers] = useState<Record<number, Member[]>>({})
  const [allUsers, setAllUsers] = useState<Member[]>([])

  useEffect(() => {
    if (showCreate) setForm(EMPTY_FORM)
  }, [showCreate])

  useEffect(() => {
    fetch('/api/users')
      .then((r) => r.json())
      .then((d) => setAllUsers(d.users ?? []))
      .catch(() => setAllUsers([]))
  }, [])

  async function loadMembers(brandId: number) {
    try {
      const res = await fetch(`/api/brands/${brandId}/members`)
      const data = await res.json()
      setMembers((prev) => ({ ...prev, [brandId]: data.members ?? [] }))
    } catch {
      setMembers((prev) => ({ ...prev, [brandId]: [] }))
    }
  }

  async function addMember(brandId: number, userId: number) {
    const res = await fetch(`/api/brands/${brandId}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      toast.error(data?.error ?? 'Failed to add member')
      return
    }
    await loadMembers(brandId)
    toast.success('Member added')
  }

  async function removeMember(brandId: number, userId: number) {
    const res = await fetch(`/api/brands/${brandId}/members`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      toast.error(data?.error ?? 'Failed to remove member')
      return
    }
    setMembers((prev) => ({
      ...prev,
      [brandId]: (prev[brandId] ?? []).filter((m) => m.id !== userId),
    }))
    toast.success('Member removed')
  }

  function startEdit(brand: Brand) {
    setEditingId(brand.id)
    setShowCreate(false)
    setForm(brandToForm(brand))
    setError(null)
    void loadMembers(brand.id)
  }

  function cancelForm() {
    setEditingId(null)
    setShowCreate(false)
    setForm(EMPTY_FORM)
    setError(null)
  }

  async function submit() {
    if (!form.name.trim()) {
      setError('Name is required')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const payload = { ...form }
      const url = editingId ? `/api/brands/${editingId}` : '/api/brands'
      const method = editingId ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? `HTTP ${res.status}`)
      }
      await refresh()
      cancelForm()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save')
    } finally {
      setBusy(false)
    }
  }

  async function remove(brand: Brand) {
    setBusy(true)
    try {
      const res = await fetch(`/api/brands/${brand.id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? `HTTP ${res.status}`)
      }
      await refresh()
      if (editingId === brand.id) cancelForm()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header title="Brands" description="Manage brand workspaces. All users can switch between brands." />
      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {loading ? 'Loading…' : `${brands.length} brand${brands.length === 1 ? '' : 's'}`}
          </p>
          <Button
            variant={showCreate ? 'outline' : 'default'}
            onClick={() => {
              setShowCreate((v) => !v)
              setEditingId(null)
              setError(null)
            }}
          >
            {showCreate ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
            {showCreate ? 'Cancel' : 'New Brand'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {brands.map((brand) => (
            <Card key={brand.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg shrink-0 mt-0.5" style={{ background: brand.color }} />
                  <div className="flex-1 min-w-0">
                    <CardTitle className="font-semibold text-sm truncate">{brand.name}</CardTitle>
                    {brand.description && (
                      <p className="text-xs mt-0.5 text-muted-foreground">{brand.description}</p>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <dl className="space-y-1.5 text-xs text-muted-foreground">
                  {brand.tone && (
                    <div>
                      <dt className="inline font-medium text-foreground">Tone:</dt>{' '}
                      <dd className="inline">{brand.tone}</dd>
                    </div>
                  )}
                  {brand.audience && (
                    <div>
                      <dt className="inline font-medium text-foreground">Audience:</dt>{' '}
                      <dd className="inline">{brand.audience}</dd>
                    </div>
                  )}
                  {brand.brandDos && (
                    <div>
                      <dt className="inline font-medium text-foreground">Always:</dt>{' '}
                      <dd className="inline">{brand.brandDos}</dd>
                    </div>
                  )}
                  {brand.brandDonts && (
                    <div>
                      <dt className="inline font-medium text-foreground">Never:</dt>{' '}
                      <dd className="inline">{brand.brandDonts}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="inline font-medium text-foreground">Default lang:</dt>{' '}
                    <dd className="inline">{brand.defaultLanguage ?? 'en'}</dd>
                  </div>
                </dl>

                <div className="flex items-center gap-2 pt-1">
                  {isAdmin ? (
                    <>
                      <Button variant="outline" size="sm" onClick={() => startEdit(brand)}>
                        <Pencil className="w-3 h-3 mr-1.5" />
                        Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" disabled={busy} className="text-destructive hover:text-destructive">
                            <Trash2 className="w-3 h-3 mr-1.5" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete brand</AlertDialogTitle>
                        <AlertDialogDescription>
                          Delete brand &ldquo;{brand.name}&rdquo;? Existing history will be preserved but un-linked.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => remove(brand)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                      </AlertDialog>
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium"
                      style={{ background: 'var(--bg-2)', color: 'var(--fg-subtle)' }}>
                      <Lock className="w-3 h-3" /> Admin only
                    </div>
                  )}
                </div>

                {editingId === brand.id && (
                  <>
                    <BrandForm
                      form={form}
                      setForm={setForm}
                      onCancel={cancelForm}
                      onSubmit={submit}
                      busy={busy}
                      error={error}
                      mode="edit"
                    />
                    <TeamSection
                      brandId={brand.id}
                      members={members[brand.id] ?? []}
                      allUsers={allUsers}
                      onAdd={(userId) => addMember(brand.id, userId)}
                      onRemove={(userId) => removeMember(brand.id, userId)}
                    />
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {showCreate && !editingId && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Palette className="w-4 h-4" />
                New brand
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BrandForm
                form={form}
                setForm={setForm}
                onCancel={cancelForm}
                onSubmit={submit}
                busy={busy}
                error={error}
                mode="create"
              />
            </CardContent>
          </Card>
        )}

        {!loading && brands.length === 0 && !showCreate && (
          <div className="rounded-xl p-8 text-center border border-dashed">
            <p className="text-sm text-muted-foreground">
              No brands yet. Create your first brand to start scoping workflows.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function BrandForm({
  form,
  setForm,
  onCancel,
  onSubmit,
  busy,
  error,
  mode,
}: {
  form: FormState
  setForm: (next: FormState) => void
  onCancel: () => void
  onSubmit: () => void
  busy: boolean
  error: string | null
  mode: 'create' | 'edit'
}) {
  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm({ ...form, [key]: value })
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Name *">
          <Input
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="e.g. Decode Vale"
          />
        </Field>
        <Field label="Color">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.color}
              onChange={(e) => update('color', e.target.value)}
              className="w-10 h-9 rounded-lg cursor-pointer"
              style={{ border: '1px solid var(--border)', background: 'var(--bg)' }}
            />
            <Input
              type="text"
              value={form.color}
              onChange={(e) => update('color', e.target.value)}
              className="flex-1 font-mono"
            />
          </div>
        </Field>
      </div>

      <Field label="Description">
        <Input
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="Short summary of this brand workspace"
        />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Tone">
          <Input
            value={form.tone}
            onChange={(e) => update('tone', e.target.value)}
            placeholder="e.g. confident, wry, plain-spoken"
          />
        </Field>
        <Field label="Audience">
          <Input
            value={form.audience}
            onChange={(e) => update('audience', e.target.value)}
            placeholder="e.g. mid-30s, urban, design-aware"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Brand dos">
          <Textarea
            value={form.brandDos}
            onChange={(e) => update('brandDos', e.target.value)}
            rows={3}
            placeholder="e.g. Always use active voice, cite sources"
          />
        </Field>
        <Field label="Brand don'ts">
          <Textarea
            value={form.brandDonts}
            onChange={(e) => update('brandDonts', e.target.value)}
            rows={3}
            placeholder="e.g. Never use jargon, avoid passive voice"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Field label="Default language">
          <select
            value={form.defaultLanguage}
            onChange={(e) => update('defaultLanguage', e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Default image style ID">
          <Input
            value={form.defaultImageStyleId}
            onChange={(e) => update('defaultImageStyleId', e.target.value)}
            placeholder="optional"
          />
        </Field>
        <Field label="Default video style ID">
          <Input
            value={form.defaultVideoStyleId}
            onChange={(e) => update('defaultVideoStyleId', e.target.value)}
            placeholder="optional"
          />
        </Field>
      </div>

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}

      <div className="flex items-center gap-2 pt-1">
        <Button onClick={onSubmit} disabled={busy}>
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Save className="w-3.5 h-3.5 mr-1.5" />}
          {busy ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create brand'}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

function TeamSection({
  brandId,
  members,
  allUsers,
  onAdd,
  onRemove,
}: {
  brandId: number
  members: Member[]
  allUsers: Member[]
  onAdd: (userId: number) => void
  onRemove: (userId: number) => void
}) {
  const memberIds = new Set(members.map((m) => m.id))
  const candidates = allUsers.filter((u) => u.role !== 'admin' && !memberIds.has(u.id))

  return (
    <div className="pt-3 border-t border-border/60">
      <Label className="text-xs font-medium text-muted-foreground">Team Members</Label>
      <div className="space-y-1 mt-2">
        {members.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No members yet.</p>
        )}
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center gap-2 p-2 rounded-lg bg-secondary"
          >
            <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center text-xs font-medium text-primary shrink-0">
              {member.name[0]?.toUpperCase()}
            </div>
            <span className="flex-1 text-sm truncate">{member.name}</span>
            <Badge variant="outline" className="text-[10px]">
              {member.role}
            </Badge>
            {member.role !== 'admin' && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => onRemove(member.id)}
                aria-label="Remove member"
              >
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-2">
        <select
          key={`add-${brandId}-${members.length}`}
          className="w-full text-sm bg-secondary border border-border rounded-lg px-3 py-2"
          defaultValue=""
          onChange={(e) => {
            const value = e.target.value
            if (value) onAdd(parseInt(value))
            e.target.value = ''
          }}
        >
          <option value="">+ Add team member...</option>
          {candidates.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
        {candidates.length === 0 && (
          <p className="text-[11px] text-muted-foreground mt-1 italic">
            All non-admin users are already on this brand.
          </p>
        )}
      </div>
    </div>
  )
}
