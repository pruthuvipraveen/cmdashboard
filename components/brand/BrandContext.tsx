'use client'

import { createContext, useCallback, useEffect, useMemo, useState } from 'react'

export type Brand = {
  id: number
  name: string
  slug: string
  description: string | null
  color: string
  tone: string | null
  audience: string | null
  brandDos: string | null
  brandDonts: string | null
  defaultLanguage: string | null
  defaultImageStyleId: string | null
  defaultVideoStyleId: string | null
  createdBy: number
  createdAt: string
}

export type BrandContextValue = {
  brands: Brand[]
  activeBrand: Brand | null
  setActiveBrand: (brand: Brand | null) => void
  refresh: () => Promise<void>
  loading: boolean
}

const STORAGE_KEY = 'activeBrandId'
const COOKIE_NAME = 'activeBrandId'

function writeCookie(value: number | null) {
  if (typeof document === 'undefined') return
  if (value === null) {
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`
  } else {
    document.cookie = `${COOKIE_NAME}=${value}; path=/; max-age=31536000; SameSite=Lax`
  }
}

function readCookie(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|;\s*)activeBrandId=(\d+)/)
  return match?.[1] ?? null
}

const BrandContext = createContext<BrandContextValue>({
  brands: [],
  activeBrand: null,
  setActiveBrand: () => {},
  refresh: async () => {},
  loading: true,
})

export default BrandContext

export function BrandProvider({ children }: { children: React.ReactNode }) {
  const [brands, setBrands] = useState<Brand[]>([])
  const [activeBrandId, setActiveBrandIdState] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchBrands = useCallback(async () => {
    try {
      const res = await fetch('/api/brands', { cache: 'no-store' })
      if (!res.ok) {
        setBrands([])
        return
      }
      const data = (await res.json()) as { brands?: Brand[] }
      setBrands(data.brands ?? [])
    } catch {
      setBrands([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    try {
      const stored = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null
      const raw = stored ?? readCookie()
      if (raw) {
        const parsed = parseInt(raw)
        if (Number.isFinite(parsed)) setActiveBrandIdState(parsed)
      }
    } catch {
      // ignore
    }
    void fetchBrands()
  }, [fetchBrands])

  // Auto-select first brand once loaded if none selected or selected brand was deleted.
  // Clear selection if the user has no brands assigned.
  useEffect(() => {
    if (loading) return
    if (brands.length === 0) {
      if (activeBrandId !== null) {
        setActiveBrandIdState(null)
        try {
          window.localStorage.removeItem(STORAGE_KEY)
        } catch {
          // ignore
        }
        writeCookie(null)
      }
      return
    }
    if (activeBrandId === null || !brands.some((b) => b.id === activeBrandId)) {
      const next = brands[0]
      setActiveBrandIdState(next.id)
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next.id))
      } catch {
        // ignore
      }
      writeCookie(next.id)
    }
  }, [loading, brands, activeBrandId])

  const setActiveBrand = useCallback((brand: Brand | null) => {
    setActiveBrandIdState(brand?.id ?? null)
    try {
      if (brand) window.localStorage.setItem(STORAGE_KEY, String(brand.id))
      else window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    writeCookie(brand?.id ?? null)
  }, [])

  const activeBrand = useMemo(
    () => brands.find((b) => b.id === activeBrandId) ?? null,
    [brands, activeBrandId],
  )

  const value: BrandContextValue = useMemo(
    () => ({ brands, activeBrand, setActiveBrand, refresh: fetchBrands, loading }),
    [brands, activeBrand, setActiveBrand, fetchBrands, loading],
  )

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>
}
