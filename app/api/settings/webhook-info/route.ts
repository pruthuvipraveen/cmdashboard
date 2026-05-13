import { auth } from '@/lib/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  return new Response(
    JSON.stringify({ webhookSecret: process.env.WEBHOOK_SECRET ?? null }),
    { headers: { 'Content-Type': 'application/json' } },
  )
}
