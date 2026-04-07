'use client'

import { SidebarTrigger } from '@/components/ui/sidebar'
import { signOut, useSession } from 'next-auth/react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface TopBarProps {
  title?: string
}

export function TopBar({ title = 'Dashboard' }: TopBarProps) {
  const { data: session } = useSession()

  const userName = session?.user?.name ?? session?.user?.email ?? 'Gebruiker'
  const bedrijfNaam = session?.user?.bedrijfNaam ?? ''
  const initial = userName.charAt(0).toUpperCase()

  function handleSignOut() {
    signOut({ callbackUrl: '/login' })
  }

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="text-slate-400 hover:text-white" />
        <h1 className="text-lg font-semibold text-slate-100">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {bedrijfNaam && (
          <span className="bg-slate-700 text-blue-400 px-2 py-0.5 rounded text-xs font-medium">
            {bedrijfNaam}
          </span>
        )}
        <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Gebruikersmenu"
          className="w-9 h-9 rounded-full bg-blue-400 text-slate-950 font-bold text-sm hover:bg-blue-300 cursor-pointer select-none flex items-center justify-center"
        >
          {initial}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-slate-900 border-slate-700 text-slate-200">
          <DropdownMenuLabel className="space-y-0.5">
            <p className="text-sm font-medium">{userName}</p>
            {bedrijfNaam && (
              <p className="text-xs font-normal text-slate-400">{bedrijfNaam}</p>
            )}
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-slate-700" />
          <DropdownMenuItem
            className="cursor-pointer hover:bg-slate-800 focus:bg-slate-800"
            onClick={handleSignOut}
          >
            Uitloggen
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      </div>
    </header>
  )
}
