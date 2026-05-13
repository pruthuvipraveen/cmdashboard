import { db } from '@/lib/db'
import { brands } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export type Brand = typeof brands.$inferSelect

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function getBrandVoiceInjection(brand: Brand | null | undefined): string {
  if (!brand) return ''
  const parts: string[] = []
  if (brand.name) parts.push(`Name: ${brand.name}`)
  if (brand.tone?.trim()) parts.push(`Tone: ${brand.tone.trim()}`)
  if (brand.audience?.trim()) parts.push(`Audience: ${brand.audience.trim()}`)
  if (brand.brandDos?.trim()) parts.push(`Always: ${brand.brandDos.trim()}`)
  if (brand.brandDonts?.trim()) parts.push(`Never: ${brand.brandDonts.trim()}`)
  if (parts.length <= 1) return ''
  return `\n\nBrand context — ${parts.join('. ')}.`
}

export async function loadBrand(brandId: number | null | undefined): Promise<Brand | null> {
  if (!brandId || !Number.isFinite(brandId)) return null
  const [row] = await db.select().from(brands).where(eq(brands.id, brandId)).limit(1)
  return row ?? null
}
