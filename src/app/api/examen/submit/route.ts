import { auth } from '@/lib/auth'
import { db } from '@/db'
import { progress, certificaten, questions, antwoorden, modules } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { berekenScorePct, isGeslaagd } from '@/lib/utils'

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return Response.json({ error: 'Niet ingelogd' }, { status: 401 })

  const { moduleId, antwoordenMap } = await req.json()
  // antwoordenMap: { [questionId]: antwoordId }

  const [module] = await db.select().from(modules).where(eq(modules.id, moduleId)).limit(1)
  if (!module) return Response.json({ error: 'Module niet gevonden' }, { status: 404 })

  // Check max pogingen
  const [bestaandProgress] = await db.select().from(progress)
    .where(and(eq(progress.userId, session.user.id), eq(progress.moduleId, moduleId)))
    .limit(1)

  if (module.maxPogingen && bestaandProgress && bestaandProgress.pogingen >= module.maxPogingen) {
    return Response.json({ error: 'Maximum aantal pogingen bereikt' }, { status: 403 })
  }

  // Bereken score server-side
  const alleVragen = await db.select().from(questions).where(eq(questions.moduleId, moduleId))
  let correct = 0
  for (const vraag of alleVragen) {
    const gekozenAntwoordId = antwoordenMap[vraag.id]
    if (!gekozenAntwoordId) continue
    const [antw] = await db.select().from(antwoorden)
      .where(and(eq(antwoorden.id, gekozenAntwoordId), eq(antwoorden.isCorrect, true)))
      .limit(1)
    if (antw) correct++
  }

  const scorePct = berekenScorePct(correct, alleVragen.length)
  const geslaagd = isGeslaagd(scorePct)
  const nieuwePoging = (bestaandProgress?.pogingen ?? 0) + 1

  if (bestaandProgress) {
    await db.update(progress).set({
      score: correct,
      pogingen: nieuwePoging,
      voltooid: geslaagd,
      bijgewerktOp: new Date(),
    }).where(eq(progress.id, bestaandProgress.id))
  } else {
    await db.insert(progress).values({
      userId: session.user.id,
      moduleId,
      voltooid: geslaagd,
      score: correct,
      pogingen: 1,
    })
  }

  // Certificaat aanmaken bij slagen (alleen officieel examen)
  let certificaatId: string | null = null
  if (geslaagd && module.type === 'examen') {
    const uniekeCode = crypto.randomUUID()
    const [cert] = await db.insert(certificaten).values({
      userId: session.user.id,
      courseId: module.courseId,
      scorePct,
      uniekeCode,
    }).returning()
    certificaatId = cert.id
  }

  return Response.json({
    ok: true,
    scorePct,
    correct,
    totaal: alleVragen.length,
    geslaagd,
    certificaatId,
  })
}
