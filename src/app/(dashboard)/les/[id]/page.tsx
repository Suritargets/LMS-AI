import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { db } from '@/db'
import { modules, lessons } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { LesContent } from '@/components/les/LesContent'

export default async function LesPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) redirect('/login')

  const { id } = await params

  const [module] = await db.select().from(modules).where(eq(modules.id, id)).limit(1)
  if (!module || module.type !== 'les') notFound()

  const [lesson] = await db.select().from(lessons).where(eq(lessons.moduleId, id)).limit(1)
  if (!lesson) notFound()

  const segmenten = JSON.parse(lesson.videoScript) as Array<{ tekst: string; startFrame: number; duurFrames: number }>

  return (
    <LesContent
      moduleId={id}
      titel={module.titel}
      segmenten={segmenten}
      duurSec={lesson.duurSec}
      documentatieMd={lesson.documentatieMd}
    />
  )
}
