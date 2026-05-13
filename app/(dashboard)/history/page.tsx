import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import HistoryClient from './HistoryClient'

export default async function HistoryPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <HistoryClient />
    </div>
  )
}
