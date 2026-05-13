'use client'

import { useBrand } from './useBrand'

export default function BrandBadge() {
  const { activeBrand } = useBrand()
  if (!activeBrand) return null
  return (
    <div
      className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs font-medium"
      style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--fg-muted)' }}
    >
      <span className="w-2 h-2 rounded-full" style={{ background: activeBrand.color }} />
      <span>Working in: <span style={{ color: 'var(--fg)' }}>{activeBrand.name}</span></span>
    </div>
  )
}
