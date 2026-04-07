'use client'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { RemotionPlayer } from './RemotionPlayer'
import { DocumentatieTab } from './DocumentatieTab'

interface Segment { tekst: string; startFrame: number; duurFrames: number }

interface Props {
  moduleId: string
  titel: string
  segmenten: Segment[]
  duurSec: number
  documentatieMd: string
}

export function LesContent({ moduleId, titel, segmenten, duurSec, documentatieMd }: Props) {
  const router = useRouter()
  const [voltooid, setVoltooid] = useState(false)

  const handleEinde = useCallback(async () => {
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId, voltooid: true }),
    })
    setVoltooid(true)
  }, [moduleId])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">{titel}</h1>
        {voltooid && (
          <Button onClick={() => router.push('/dashboard')} className="bg-green-600 hover:bg-green-500">
            Volgende →
          </Button>
        )}
      </div>
      <Tabs defaultValue="video">
        <TabsList className="bg-slate-800">
          <TabsTrigger value="video" className="data-[state=active]:bg-blue-600">Video</TabsTrigger>
          <TabsTrigger value="docs" className="data-[state=active]:bg-blue-600">Documentatie</TabsTrigger>
        </TabsList>
        <TabsContent value="video" className="mt-4">
          <RemotionPlayer segmenten={segmenten} titel={titel} duurSec={duurSec} onEinde={handleEinde} />
          {!voltooid && (
            <p className="text-gray-400 text-sm mt-2">Kijk de video tot het einde om de les te voltooien.</p>
          )}
        </TabsContent>
        <TabsContent value="docs" className="mt-4 bg-slate-800 rounded-xl border border-slate-700">
          <DocumentatieTab markdown={documentatieMd} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
