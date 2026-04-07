import { auth } from '@/lib/auth'
import { db } from '@/db'
import { questions, antwoorden, lessons, modules } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { genereerQuizVragen } from '@/lib/ai-quiz'
import { seedVragen } from '@/db/seed-questions'

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return Response.json({ error: 'Niet ingelogd' }, { status: 401 })

  const { moduleId } = await req.json()

  const bestaandeVragen = await db.select().from(questions).where(eq(questions.moduleId, moduleId))
  if (bestaandeVragen.length > 0) {
    return Response.json({ ok: true, aangemaakt: false })
  }

  const [module] = await db.select().from(modules).where(eq(modules.id, moduleId)).limit(1)
  const lesModules = await db.select().from(modules).where(eq(modules.courseId, module.courseId))
  const lesModule = lesModules.find(m => m.type === 'les')

  let documentatieMd = ''
  if (lesModule) {
    const [les] = await db.select().from(lessons).where(eq(lessons.moduleId, lesModule.id)).limit(1)
    if (les) documentatieMd = les.documentatieMd
  }

  try {
    const result = await genereerQuizVragen(documentatieMd || 'AI basiskennis voor Nederlandse bedrijven', 'finance')
    for (const vr of result.vragen) {
      const [q] = await db.insert(questions).values({
        moduleId, vraagTekst: vr.vraag, type: 'mc', aiGegenereerd: true, generatieStatus: 'voltooid',
      }).returning()
      for (const ant of vr.antwoorden) {
        await db.insert(antwoorden).values({ questionId: q.id, tekst: ant.tekst, isCorrect: ant.correct })
      }
    }
    return Response.json({ ok: true, aangemaakt: true, aantalVragen: result.vragen.length })
  } catch {
    for (const vr of seedVragen.slice(0, 10)) {
      const [q] = await db.insert(questions).values({
        moduleId, vraagTekst: vr.vraagTekst, type: 'mc', aiGegenereerd: false, generatieStatus: 'voltooid',
      }).returning()
      for (const ant of vr.antwoorden) {
        await db.insert(antwoorden).values({ questionId: q.id, ...ant })
      }
    }
    return Response.json({ ok: true, aangemaakt: true, fallback: true })
  }
}
