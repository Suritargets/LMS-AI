'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

interface Antwoord { id: string; tekst: string; isCorrect: boolean }
interface Vraag { id: string; vraagTekst: string; antwoorden: Antwoord[] }

interface Props {
  vragen: Vraag[]
  moduleId: string
  isMock: boolean
  maxMinuten?: number
}

export function ExamenScherm({ vragen, moduleId, isMock, maxMinuten = 20 }: Props) {
  const router = useRouter()
  const [antwoordenMap, setAntwoordenMap] = useState<Record<string, string>>({})
  const [secondsLeft, setSecondsLeft] = useState(maxMinuten * 60)
  const [ingediend, setIngediend] = useState(false)
  const [resultaat, setResultaat] = useState<{ scorePct: number; correct: number; totaal: number; geslaagd: boolean; certificaatId: string | null } | null>(null)
  const submitRef = useRef(false)

  const handleSubmit = useCallback(async () => {
    if (submitRef.current) return
    submitRef.current = true
    setIngediend(true)

    const res = await fetch('/api/examen/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId, antwoordenMap }),
    })
    const data = await res.json()

    if (!isMock && data.geslaagd && data.certificaatId) {
      router.push(`/resultaat/${data.certificaatId}`)
      return
    }

    setResultaat(data)
  }, [moduleId, antwoordenMap, isMock, router])

  // Countdown timer
  useEffect(() => {
    if (ingediend) return
    if (secondsLeft <= 0) {
      handleSubmit()
      return
    }
    const timer = setInterval(() => setSecondsLeft(s => s - 1), 1000)
    return () => clearInterval(timer)
  }, [secondsLeft, ingediend, handleSubmit])

  function kiesAntwoord(questionId: string, antwoordId: string) {
    if (ingediend) return
    setAntwoordenMap(m => ({ ...m, [questionId]: antwoordId }))
  }

  const minutesLeft = Math.floor(secondsLeft / 60)
  const secsLeft = secondsLeft % 60
  const timerColor = secondsLeft < 120 ? 'text-red-400' : 'text-gray-300'
  const beantwoord = Object.keys(antwoordenMap).length

  if (resultaat) {
    return (
      <div className="flex flex-col items-center gap-6 py-12 text-center">
        <div className="text-6xl">{resultaat.geslaagd ? '🎉' : '📚'}</div>
        <h2 className="text-3xl font-bold text-white">{isMock ? 'Mock Examen' : 'Examen'} Resultaat</h2>
        <div className="text-6xl font-bold text-blue-400">{resultaat.scorePct}%</div>
        <p className="text-gray-400">{resultaat.correct} van {resultaat.totaal} vragen correct</p>
        {resultaat.geslaagd
          ? <p className="text-green-400 font-semibold">Geslaagd! ✓</p>
          : <p className="text-yellow-400 font-semibold">Niet geslaagd — minimum is 70%</p>
        }
        <div className="flex gap-4 mt-4">
          {isMock && (
            <Button variant="outline" onClick={() => {
              setAntwoordenMap({})
              setSecondsLeft(maxMinuten * 60)
              setIngediend(false)
              setResultaat(null)
              submitRef.current = false
            }}>
              Opnieuw proberen
            </Button>
          )}
          <Button onClick={() => router.push('/dashboard')}>Terug naar dashboard</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header met timer */}
      <div className="flex items-center justify-between bg-slate-800 rounded-xl p-4 border border-slate-700 sticky top-0 z-10">
        <div>
          <p className="text-sm text-gray-400">{beantwoord} / {vragen.length} beantwoord</p>
          <Progress value={(beantwoord / vragen.length) * 100} className="h-1 mt-1 w-32 [&>div]:bg-blue-500" />
        </div>
        <div className={`text-2xl font-mono font-bold ${timerColor}`}>
          {String(minutesLeft).padStart(2, '0')}:{String(secsLeft).padStart(2, '0')}
        </div>
        <AlertDialog>
          <AlertDialogTrigger
            disabled={ingediend}
            render={<Button disabled={ingediend} className="bg-green-600 hover:bg-green-500">Inleveren</Button>}
          />
          <AlertDialogContent className="bg-slate-800 border-slate-700">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-white">Examen inleveren?</AlertDialogTitle>
              <AlertDialogDescription className="text-gray-400">
                Je hebt {beantwoord} van {vragen.length} vragen beantwoord. Weet je zeker dat je wilt inleveren?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-slate-700 text-white border-slate-600">Terug</AlertDialogCancel>
              <AlertDialogAction onClick={handleSubmit} className="bg-green-600 hover:bg-green-500">
                Ja, inleveren
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Vragen */}
      {vragen.map((vraag, qi) => (
        <div key={vraag.id} className="bg-slate-800 rounded-xl p-6 border border-slate-700 space-y-4">
          <p className="text-white font-semibold">{qi + 1}. {vraag.vraagTekst}</p>
          <div className="grid gap-2">
            {vraag.antwoorden.map((ant) => {
              const gekozen = antwoordenMap[vraag.id] === ant.id
              return (
                <button
                  key={ant.id}
                  onClick={() => kiesAntwoord(vraag.id, ant.id)}
                  disabled={ingediend}
                  className={`w-full p-3 rounded-lg border text-left transition-colors ${
                    gekozen
                      ? 'bg-blue-600 border-blue-400 text-white'
                      : 'bg-slate-700 border-slate-600 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  {ant.tekst}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
