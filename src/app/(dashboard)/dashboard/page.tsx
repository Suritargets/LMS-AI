import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/db'
import { modules, progress } from '@/db/schema'
import { eq } from 'drizzle-orm'
import Link from 'next/link'
import { TopBar } from '@/components/layout/TopBar'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ResetButton } from '@/components/dashboard/ResetButton'

type ModuleType = 'les' | 'flashcard' | 'quiz' | 'mock_examen' | 'examen'

const validModuleTypes = ['les', 'flashcard', 'quiz', 'mock_examen', 'examen'] as const

function isModuleType(t: string): t is ModuleType {
  return (validModuleTypes as readonly string[]).includes(t)
}

const typeIconMap: Record<ModuleType, string> = {
  les: '📖',
  flashcard: '🃏',
  quiz: '🎯',
  mock_examen: '📝',
  examen: '🏆',
}

function getModuleRoute(type: ModuleType, id: string): string {
  switch (type) {
    case 'les':
      return `/les/${id}`
    case 'flashcard':
      return `/flashcard/${id}`
    case 'quiz':
      return `/quiz/${id}`
    case 'mock_examen':
    case 'examen':
      return `/examen/${id}`
  }
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect('/login')

  const alleModules = await db.select().from(modules).orderBy(modules.volgorde)
  const alleProgress = await db.select().from(progress).where(eq(progress.userId, session.user.id))

  const modulesMetStatus = alleModules.flatMap((m) => {
    if (!isModuleType(m.type)) return []
    return [{
      id: m.id,
      titel: m.titel,
      type: m.type,
      volgorde: m.volgorde,
      voltooid: alleProgress.find((p) => p.moduleId === m.id)?.voltooid ?? false,
    }]
  })

  const voortgangPct = alleModules.length
    ? Math.round((modulesMetStatus.filter((m) => m.voltooid).length / alleModules.length) * 100)
    : 0

  const naam = session.user.name ?? session.user.email ?? 'Gebruiker'

  return (
    <>
      <TopBar title="Dashboard" userName={naam} bedrijfNaam={session.user.bedrijfNaam ?? ''} />
      <div className="flex-1 p-6 space-y-8">
        {/* Welcome + overall progress */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-100">
              Welkom terug, {naam}!
            </h2>
            <ResetButton />
          </div>
          <div className="max-w-md space-y-2">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>Totale voortgang</span>
              <span className="text-blue-400 font-semibold">{voortgangPct}%</span>
            </div>
            <Progress value={voortgangPct} className="h-3 [&>div]:bg-green-400" />
          </div>
        </div>

        {/* Module cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {modulesMetStatus.map((module, index) => {
            const href = getModuleRoute(module.type, module.id)
            const unlocked = index === 0 || modulesMetStatus[index - 1].voltooid
            const card = (
              <Card className={`bg-slate-800 border-slate-700 transition-colors h-full relative ${unlocked ? 'hover:border-blue-400 cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-2xl">{unlocked ? typeIconMap[module.type] : '🔒'}</span>
                    {module.voltooid ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-green-400/10 text-green-400 border border-green-400/20">
                        ✓ Voltooid
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-xs font-medium px-2 py-1 rounded-full bg-slate-700 text-slate-400 border border-slate-600">
                        {unlocked ? 'Niet gestart' : 'Vergrendeld'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-200 leading-snug">
                    {module.titel}
                  </p>
                </CardContent>
              </Card>
            )
            return unlocked
              ? <Link key={module.id} href={href}>{card}</Link>
              : <div key={module.id}>{card}</div>
          })}
        </div>

        {alleModules.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <p className="text-4xl mb-3">📚</p>
            <p className="text-lg">Nog geen modules beschikbaar.</p>
          </div>
        )}
      </div>
    </>
  )
}
