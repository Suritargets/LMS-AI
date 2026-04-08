import { auth } from '@/lib/auth'
import { db } from '@/db'
import { progress, certificaten } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function POST() {
  const session = await auth()
  if (!session) return Response.json({ error: 'Niet ingelogd' }, { status: 401 })

  await db.delete(progress).where(eq(progress.userId, session.user.id))
  await db.delete(certificaten).where(eq(certificaten.userId, session.user.id))

  return Response.json({ ok: true })
}
