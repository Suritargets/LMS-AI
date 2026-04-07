import { auth } from '@/lib/auth'
import { db } from '@/db'
import { progress } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return Response.json({ error: 'Niet ingelogd' }, { status: 401 })

  const { moduleId, voltooid, score } = await req.json()

  const [bestaand] = await db
    .select()
    .from(progress)
    .where(and(eq(progress.userId, session.user.id), eq(progress.moduleId, moduleId)))
    .limit(1)

  if (bestaand) {
    await db
      .update(progress)
      .set({ voltooid: voltooid ?? bestaand.voltooid, score: score ?? bestaand.score, bijgewerktOp: new Date() })
      .where(eq(progress.id, bestaand.id))
  } else {
    await db.insert(progress).values({
      userId: session.user.id,
      moduleId,
      voltooid: voltooid ?? false,
      score: score ?? 0,
      pogingen: 0,
    })
  }

  return Response.json({ ok: true })
}
