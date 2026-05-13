'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '@/components/dashboard/Header'
import {
  Users as UsersIcon,
  Plus,
  Trash2,
  Pencil,
  Loader2,
  X,
  ShieldCheck,
  User as UserIcon,
  Check,
} from 'lucide-react'

interface AppUser {
  id: number
  name: string
  email: string
  role: 'admin' | 'user'
  createdAt: string
}

interface BrandLite {
  id: number
  name: string
  color: string
}

type Mode = 'list' | 'create' | 'edit'

export default function UsersClient({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<AppUser[]>([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState<Mode>('list')
  const [editing, setEditing] = useState<AppUser | null>(null)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'admin' | 'user'>('user')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [allBrands, setAllBrands] = useState<BrandLite[]>([])
  const [selectedBrandIds, setSelectedBrandIds] = useState<number[]>([])

  const load = async () => {
    const res = await fetch('/api/users')
    const data = await res.json()
    setUsers(data.users ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetch('/api/users')
      .then((r) => r.json())
      .then((data) => {
        setUsers(data.users ?? [])
        setLoading(false)
      })
    fetch('/api/brands')
      .then((r) => r.json())
      .then((d) =>
        setAllBrands(
          (d.brands ?? []).map((b: { id: number; name: string; color: string }) => ({
            id: b.id,
            name: b.name,
            color: b.color,
          })),
        ),
      )
      .catch(() => setAllBrands([]))
  }, [])

  function resetForm() {
    setName('')
    setEmail('')
    setPassword('')
    setRole('user')
    setError(null)
    setSelectedBrandIds([])
  }

  function startCreate() {
    resetForm()
    setEditing(null)
    setMode('create')
  }

  function startEdit(u: AppUser) {
    setEditing(u)
    setName(u.name)
    setEmail(u.email)
    setPassword('')
    setRole(u.role)
    setError(null)
    setSelectedBrandIds([])
    setMode('edit')
    fetch(`/api/users/${u.id}/brands`)
      .then((r) => r.json())
      .then((d) => setSelectedBrandIds(d.brandIds ?? []))
      .catch(() => setSelectedBrandIds([]))
  }

  function closeForm() {
    setMode('list')
    setEditing(null)
    resetForm()
  }

  function changeRole(next: 'admin' | 'user') {
    setRole(next)
    if (next === 'admin') setSelectedBrandIds([])
  }

  async function submit() {
    setError(null)
    setSaving(true)
    try {
      const isEdit = mode === 'edit' && editing
      const url = isEdit ? `/api/users/${editing!.id}` : '/api/users'
      const method = isEdit ? 'PUT' : 'POST'
      const body: Record<string, string> = { name, email, role }
      if (password) body.password = password
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to save user')
        return
      }

      const savedUserId: number | undefined = data?.user?.id ?? (isEdit ? editing!.id : undefined)
      if (savedUserId && role !== 'admin') {
        await fetch(`/api/users/${savedUserId}/brands`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ brandIds: selectedBrandIds }),
        })
      }

      await load()
      closeForm()
    } catch {
      setError('Network error')
    } finally {
      setSaving(false)
    }
  }

  async function remove(u: AppUser) {
    if (!confirm(`Delete ${u.name} (${u.email})? This cannot be undone.`)) return
    const res = await fetch(`/api/users/${u.id}`, { method: 'DELETE' })
    if (!res.ok) {
      const data = await res.json()
      alert(data.error ?? 'Failed to delete')
      return
    }
    setUsers((prev) => prev.filter((x) => x.id !== u.id))
  }

  return (
    <div className="flex flex-col h-full overflow-auto">
      <Header title="Users" description="Create and manage dashboard users" />
      <div className="flex-1 p-8 animate-fade-in">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>
              {loading ? 'Loading…' : `${users.length} ${users.length === 1 ? 'user' : 'users'}`}
            </p>
            <button
              onClick={startCreate}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
            >
              <Plus className="w-4 h-4" />
              New user
            </button>
          </div>

          <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--primary)' }} />
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <UsersIcon className="w-8 h-8 mb-3" style={{ color: 'var(--fg-subtle)' }} />
                <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>No users yet.</p>
              </div>
            ) : (
              <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {users.map((u) => {
                  const isMe = String(u.id) === currentUserId
                  return (
                    <li key={u.id} className="flex items-center gap-4 px-5 py-4">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-semibold text-white shrink-0"
                        style={{
                          background:
                            u.role === 'admin'
                              ? 'linear-gradient(135deg, var(--primary), var(--accent))'
                              : 'var(--bg-3)',
                          color: u.role === 'admin' ? '#fff' : 'var(--fg-muted)',
                        }}
                      >
                        {u.name[0]?.toUpperCase() ?? <UserIcon className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate" style={{ color: 'var(--fg)' }}>
                            {u.name}
                          </p>
                          {u.role === 'admin' && (
                            <span
                              className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full flex items-center gap-1"
                              style={{ background: 'var(--primary-glow)', color: 'var(--primary-hover)' }}
                            >
                              <ShieldCheck className="w-3 h-3" />
                              Admin
                            </span>
                          )}
                          {isMe && (
                            <span
                              className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
                              style={{ background: 'var(--bg-2)', color: 'var(--fg-muted)' }}
                            >
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-xs truncate" style={{ color: 'var(--fg-muted)' }}>
                          {u.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => startEdit(u)}
                          className="p-2 rounded-lg transition-colors"
                          style={{ color: 'var(--fg-muted)' }}
                          aria-label="Edit user"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => remove(u)}
                          disabled={isMe}
                          className="p-2 rounded-lg transition-colors disabled:opacity-30"
                          style={{ color: 'var(--danger)' }}
                          aria-label="Delete user"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {(mode === 'create' || mode === 'edit') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)' }}
            onClick={closeForm}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl p-6"
              style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-semibold" style={{ color: 'var(--fg)' }}>
                  {mode === 'edit' ? `Edit ${editing?.name}` : 'Create user'}
                </h2>
                <button onClick={closeForm} style={{ color: 'var(--fg-muted)' }}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <Field label="Name" value={name} onChange={setName} placeholder="Full name" />
                <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="user@example.com" />
                <Field
                  label={mode === 'edit' ? 'New password (leave blank to keep current)' : 'Password'}
                  type="password"
                  value={password}
                  onChange={setPassword}
                  placeholder="Min 8 characters"
                />

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
                    Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <RoleOption
                      active={role === 'user'}
                      onClick={() => changeRole('user')}
                      icon={<UserIcon className="w-4 h-4" />}
                      title="User"
                      desc="Workflow access"
                    />
                    <RoleOption
                      active={role === 'admin'}
                      onClick={() => changeRole('admin')}
                      icon={<ShieldCheck className="w-4 h-4" />}
                      title="Admin"
                      desc="Full access"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--fg-muted)' }}
                  >
                    Brand Access
                  </label>
                  <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>
                    {role === 'admin'
                      ? 'Admins have access to all brands automatically.'
                      : 'Select which brands this user can work on.'}
                  </p>
                  {role !== 'admin' && (
                    <div className="space-y-1 pt-1 max-h-56 overflow-y-auto">
                      {allBrands.map((brand) => {
                        const checked = selectedBrandIds.includes(brand.id)
                        return (
                          <label
                            key={brand.id}
                            className="flex items-center gap-3 cursor-pointer p-2 rounded-lg transition-colors"
                            style={{ background: checked ? 'var(--primary-glow)' : 'transparent' }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                setSelectedBrandIds((prev) =>
                                  e.target.checked
                                    ? [...prev, brand.id]
                                    : prev.filter((id) => id !== brand.id),
                                )
                              }}
                              className="w-4 h-4 accent-primary"
                            />
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ background: brand.color }}
                            />
                            <span className="text-sm" style={{ color: 'var(--fg)' }}>
                              {brand.name}
                            </span>
                          </label>
                        )
                      })}
                      {allBrands.length === 0 && (
                        <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>
                          No brands created yet.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {error && (
                  <p className="text-xs" style={{ color: 'var(--danger)' }}>
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={closeForm}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium"
                    style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submit}
                    disabled={saving || !name.trim() || !email.trim() || (mode === 'create' && !password)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    {mode === 'edit' ? 'Save changes' : 'Create user'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 rounded-xl text-sm"
        style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--fg)' }}
      />
    </div>
  )
}

function RoleOption({
  active,
  onClick,
  icon,
  title,
  desc,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  title: string
  desc: string
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-start gap-2 p-3 rounded-xl text-left transition-all"
      style={{
        background: active ? 'var(--primary-glow)' : 'var(--bg)',
        border: `1px solid ${active ? 'rgba(239,76,74,0.35)' : 'var(--border)'}`,
        color: active ? 'var(--primary-hover)' : 'var(--fg-muted)',
      }}
    >
      <span className="mt-0.5">{icon}</span>
      <div>
        <p className="text-sm font-semibold" style={{ color: active ? 'var(--primary-hover)' : 'var(--fg)' }}>
          {title}
        </p>
        <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>
          {desc}
        </p>
      </div>
    </button>
  )
}
