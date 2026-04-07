'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'

interface ModuleItem {
  id: string
  titel: string
  type: 'les' | 'flashcard' | 'quiz' | 'mock_examen' | 'examen'
  volgorde: number
  voltooid: boolean
}

function isModuleUnlocked(modules: ModuleItem[], index: number): boolean {
  if (index === 0) return true
  return modules[index - 1].voltooid
}

interface AppSidebarProps {
  modules: ModuleItem[]
  voortgangPct: number
  session: {
    user: {
      id: string
      name?: string | null
      email?: string | null
      bedrijfNaam?: string
    }
  }
}

const typeIconMap: Record<ModuleItem['type'], string> = {
  les: '📖',
  flashcard: '🃏',
  quiz: '🎯',
  mock_examen: '📝',
  examen: '🏆',
}

function getModuleRoute(type: ModuleItem['type'], id: string): string {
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

export function AppSidebar({ modules, voortgangPct, session }: AppSidebarProps) {
  const pathname = usePathname()

  function handleSignOut() {
    signOut({ callbackUrl: '/login' })
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="px-2 py-3">
          <span className="text-xl font-bold text-blue-400">ST-EDU-APP</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>AI Training NL</SidebarGroupLabel>
          <SidebarMenu>
            {modules.map((module, index) => {
              const href = getModuleRoute(module.type, module.id)
              const isActive = pathname === href
              const unlocked = isModuleUnlocked(modules, index)
              return (
                <SidebarMenuItem key={module.id}>
                  {unlocked ? (
                    <SidebarMenuButton
                      isActive={isActive}
                      render={<Link href={href} />}
                    >
                      <span>{typeIconMap[module.type]}</span>
                      <span className="flex-1 truncate">{module.titel}</span>
                      {module.voltooid && (
                        <span className="text-green-400 text-sm font-semibold">✓</span>
                      )}
                    </SidebarMenuButton>
                  ) : (
                    <SidebarMenuButton
                      className="opacity-40 cursor-not-allowed"
                      disabled
                    >
                      <span>🔒</span>
                      <span className="flex-1 truncate">{module.titel}</span>
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator />

        <div className="px-4 py-3 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 font-medium">Voortgang</span>
            <span className="text-blue-400 font-semibold">{voortgangPct}%</span>
          </div>
          <Progress value={voortgangPct} className="h-2 [&>div]:bg-green-400" />
        </div>
      </SidebarContent>

      <SidebarFooter>
        <div className="px-4 py-3 space-y-3">
          <div>
            <p className="text-sm font-medium text-slate-200 truncate">
              {session.user.name ?? session.user.email ?? 'Gebruiker'}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {session.user.bedrijfNaam ?? ''}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white"
            onClick={handleSignOut}
          >
            Uitloggen
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
