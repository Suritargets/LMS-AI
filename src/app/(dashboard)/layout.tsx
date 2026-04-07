import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/db'
import { modules, progress } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/AppSidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect('/login')

  const alleModules = await db.select().from(modules).orderBy(modules.volgorde)
  const alleProgress = await db.select().from(progress).where(eq(progress.userId, session.user.id))

  const modulesMetStatus = alleModules.map((m) => ({
    id: m.id,
    titel: m.titel,
    type: m.type,
    volgorde: m.volgorde,
    voltooid: alleProgress.find((p) => p.moduleId === m.id)?.voltooid ?? false,
  }))

  const voortgangPct = alleModules.length
    ? Math.round((modulesMetStatus.filter((m) => m.voltooid).length / alleModules.length) * 100)
    : 0

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-950">
        <AppSidebar
          modules={modulesMetStatus}
          voortgangPct={voortgangPct}
          session={session}
        />
        <main className="flex-1 flex flex-col">
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}
