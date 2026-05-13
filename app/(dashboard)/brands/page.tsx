import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import BrandsClient from './BrandsClient'

export default async function BrandsPage() {
  const session = await auth()
  if (!session) redirect('/login')
  if (session.user.role !== 'admin') redirect('/')

  return <BrandsClient />
}
