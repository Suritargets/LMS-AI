import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { db } from '@/db'
import { certificaten, users, courses } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { Certificaat } from '@/components/resultaat/Certificaat'
import Link from 'next/link'
import { isGeslaagd } from '@/lib/utils'

export default async function ResultaatPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) redirect('/login')

  const { id: certificaatId } = await params

  const [cert] = await db.select().from(certificaten)
    .where(and(eq(certificaten.id, certificaatId), eq(certificaten.userId, session.user.id)))
    .limit(1)

  if (!cert) notFound()

  const [course] = await db.select().from(courses).where(eq(courses.id, cert.courseId)).limit(1)
  const [user] = await db.select({ naam: users.naam, bedrijfNaam: users.bedrijfNaam })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1)

  const geslaagd = isGeslaagd(cert.scorePct)

  return (
    <div className="p-6 space-y-8">
      <div className={`rounded-xl p-6 border ${geslaagd ? 'bg-green-900/20 border-green-400/30' : 'bg-red-900/20 border-red-400/30'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {geslaagd ? '🎉 Gefeliciteerd! Geslaagd!' : '📚 Niet geslaagd'}
            </h1>
            <p className="text-gray-400 mt-1">
              {geslaagd
                ? 'Je hebt het officiële examen succesvol afgerond.'
                : `Je score van ${cert.scorePct}% is onder het minimum van 70%.`
              }
            </p>
          </div>
          <div className={`text-4xl font-bold ${geslaagd ? 'text-green-400' : 'text-red-400'}`}>
            {cert.scorePct}%
          </div>
        </div>
      </div>

      {geslaagd && (
        <Certificaat
          naam={user?.naam ?? session.user.name ?? 'Onbekend'}
          bedrijfNaam={user?.bedrijfNaam ?? session.user.bedrijfNaam ?? ''}
          coursTitel={course?.titel ?? 'AI Training'}
          scorePct={cert.scorePct}
          behaaldOp={cert.behaaldOp.toISOString()}
          uniekeCode={cert.uniekeCode}
        />
      )}

      <div className="flex justify-center gap-4 no-print">
        <Link
          href="/dashboard"
          className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          ← Terug naar dashboard
        </Link>
      </div>
    </div>
  )
}
