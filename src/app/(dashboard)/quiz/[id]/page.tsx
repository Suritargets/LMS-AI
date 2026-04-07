import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { db } from '@/db'
import { questions, antwoorden, modules, lessons } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { genereerQuizVragen } from '@/lib/ai-quiz'
import { seedVragen } from '@/db/seed-questions'
import { QuizSpel } from '@/components/quiz/QuizSpel'

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) redirect('/login')
  const { id: moduleId } = await params

  const [module] = await db.select().from(modules).where(eq(modules.id, moduleId)).limit(1)
  if (!module || module.type !== 'quiz') notFound()

  // Check of vragen al bestaan
  const bestaandeVragen = await db.select().from(questions).where(eq(questions.moduleId, moduleId))

  if (bestaandeVragen.length === 0) {
    // Genereer vragen server-side (geen fetch naar eigen route)
    const alleModules = await db.select().from(modules).where(eq(modules.courseId, module.courseId))
    const lesModule = alleModules.find(m => m.type === 'les')
    let documentatieMd = ''
    if (lesModule) {
      const [les] = await db.select().from(lessons).where(eq(lessons.moduleId, lesModule.id)).limit(1)
      if (les) documentatieMd = les.documentatieMd
    }
    try {
      const result = await genereerQuizVragen(documentatieMd || 'AI basiskennis', 'finance')
      for (const vr of result.vragen) {
        const [q] = await db.insert(questions).values({
          moduleId, vraagTekst: vr.vraag, type: 'mc', aiGegenereerd: true, generatieStatus: 'voltooid',
        }).returning()
        for (const ant of vr.antwoorden) {
          await db.insert(antwoorden).values({ questionId: q.id, tekst: ant.tekst, isCorrect: ant.correct })
        }
      }
    } catch {
      for (const vr of seedVragen) {
        const [q] = await db.insert(questions).values({
          moduleId, vraagTekst: vr.vraagTekst, type: 'mc', aiGegenereerd: false, generatieStatus: 'voltooid',
        }).returning()
        for (const ant of vr.antwoorden) {
          await db.insert(antwoorden).values({ questionId: q.id, ...ant })
        }
      }
    }
  }

  // Haal vragen op met antwoorden
  const vragenMetAntwoorden = await db
    .select({ id: questions.id, vraagTekst: questions.vraagTekst })
    .from(questions)
    .where(eq(questions.moduleId, moduleId))

  const vragenMet = await Promise.all(
    vragenMetAntwoorden.map(async (v) => {
      const ants = await db.select().from(antwoorden).where(eq(antwoorden.questionId, v.id))
      return { ...v, antwoorden: ants }
    })
  )

  if (vragenMet.length === 0) notFound()

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold text-white">{module.titel}</h1>
      <QuizSpel vragen={vragenMet} moduleId={moduleId} />
    </div>
  )
}
