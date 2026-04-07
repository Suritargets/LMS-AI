import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { db } from '@/db'
import { modules, flashcards } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { FlashcardDeck } from '@/components/flashcard/FlashcardDeck'

export default async function FlashcardPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) redirect('/login')

  const { id } = await params

  const [module] = await db.select().from(modules).where(eq(modules.id, id)).limit(1)
  if (!module || module.type !== 'flashcard') notFound()

  const kaarten = await db
    .select()
    .from(flashcards)
    .where(eq(flashcards.moduleId, id))
    .orderBy(flashcards.volgorde)

  if (kaarten.length === 0) notFound()

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-white">{module.titel}</h1>
      <FlashcardDeck kaarten={kaarten} moduleId={id} />
    </div>
  )
}
