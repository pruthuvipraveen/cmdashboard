import { auth } from './auth'
import type { Session } from 'next-auth'

export type AuthResult =
  | { ok: true; session: Session }
  | { ok: false; response: Response }

export async function requireUser(): Promise<AuthResult> {
  const session = await auth()
  if (!session?.user?.id) {
    return {
      ok: false,
      response: new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 }),
    }
  }
  return { ok: true, session }
}

export async function requireAdmin(): Promise<AuthResult> {
  const session = await auth()
  if (!session?.user?.id) {
    return {
      ok: false,
      response: new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 }),
    }
  }
  if (session.user.role !== 'admin') {
    return {
      ok: false,
      response: new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 }),
    }
  }
  return { ok: true, session }
}

export function isAdmin(session: Session | null): boolean {
  return session?.user?.role === 'admin'
}
