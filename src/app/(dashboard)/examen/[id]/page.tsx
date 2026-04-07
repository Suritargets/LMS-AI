import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { db } from '@/db'
import { modules, questions, antwoorden, progress } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { ExamenScherm } from '@/components/examen/ExamenScherm'

export default async function ExamenPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) redirect('/login')

  const { id: moduleId } = await params

  const [module] = await db.select().from(modules).where(eq(modules.id, moduleId)).limit(1)
  if (!module || (module.type !== 'mock_examen' && module.type !== 'examen')) notFound()

  // Check pogingen
  if (module.maxPogingen) {
    const [prog] = await db.select().from(progress)
      .where(and(eq(progress.userId, session.user.id), eq(progress.moduleId, moduleId)))
      .limit(1)
    if (prog && prog.pogingen >= module.maxPogingen) {
      return (
        <div className="p-6 flex flex-col items-center gap-4 py-16">
          <div className="text-5xl">🔒</div>
          <h2 className="text-2xl font-bold text-white">Maximum pogingen bereikt</h2>
          <p className="text-gray-400">Je hebt het maximum aantal pogingen ({module.maxPogingen}) voor dit examen bereikt.</p>
        </div>
      )
    }
  }

  const alleVragen = await db.select({ id: questions.id, vraagTekst: questions.vraagTekst })
    .from(questions)
    .where(eq(questions.moduleId, moduleId))

  const vragenMet = await Promise.all(
    alleVragen.map(async (v) => {
      const ants = await db.select({ id: antwoorden.id, tekst: antwoorden.tekst, isCorrect: antwoorden.isCorrect })
        .from(antwoorden)
        .where(eq(antwoorden.questionId, v.id))
      return { ...v, antwoorden: ants }
    })
  )

  if (vragenMet.length === 0) notFound()

  const isMock = module.type === 'mock_examen'

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold text-white">{module.titel}</h1>
      {isMock && (
        <p className="text-gray-400 text-sm">Dit is een oefenexamen. Je kunt meerdere pogingen doen en krijgt direct feedback.</p>
      )}
      {!isMock && (
        <p className="text-yellow-400 text-sm">⚠️ Dit is het officiële examen. Je hebt maximaal {module.maxPogingen} pogingen. Je hebt 20 minuten de tijd.</p>
      )}
      <ExamenScherm vragen={vragenMet} moduleId={moduleId} isMock={isMock} maxMinuten={20} />
    </div>
  )
}
