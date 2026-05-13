import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import UsersClient from './UsersClient'

export default async function UsersPage() {
  const session = await auth()
  if (!session) redirect('/login')
  if (session.user.role !== 'admin') redirect('/')

  return <UsersClient currentUserId={session.user.id} />
}
