import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth-helpers'
import SettingsClient from './SettingsClient'

export default async function SettingsPage() {
  const result = await requireAdmin()
  if (!result.ok) redirect('/')

  return <SettingsClient />
}
