'use client'
import { useEffect } from 'react'

export function SecurityGuard() {
  useEffect(() => {
    function blockContextMenu(e: MouseEvent) { e.preventDefault() }

    function blockKeys(e: KeyboardEvent) {
      if (e.key === 'F12') { e.preventDefault(); return }
      if (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key)) { e.preventDefault(); return }
      if (e.ctrlKey && ['u', 'c', 'a', 'p', 's'].includes(e.key.toLowerCase())) { e.preventDefault() }
    }

    document.addEventListener('contextmenu', blockContextMenu)
    document.addEventListener('keydown', blockKeys)
    return () => {
      document.removeEventListener('contextmenu', blockContextMenu)
      document.removeEventListener('keydown', blockKeys)
    }
  }, [])

  return null
}
