'use client'
import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Progress } from '@/components/ui/progress'

interface Antwoord { id: string; tekst: string; isCorrect: boolean }
interface Vraag { id: string; vraagTekst: string; antwoorden: Antwoord[] }

interface Props {
  vragen: Vraag[]
  moduleId: string
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function QuizSpel({ vragen, moduleId }: Props) {
  const router = useRouter()
  const [index, setIndex] = useState(0)
  const [gekozenId, setGekozenId] = useState<string | null>(null)
  const [ingediend, setIngediend] = useState(false)
  const [correcteAntwoorden, setCorrecteAntwoorden] = useState(0)
  const [klaar, setKlaar] = useState(false)

  const shuffledAntwoorden = useMemo(
    () => vragen.map(v => shuffleArray(v.antwoorden)),
    [vragen]
  )

  const huidigeVraag = vragen[index]
  const huidigeAntwoorden = shuffledAntwoorden[index]

  async function submitVoltooid(correct: number) {
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId, voltooid: true, score: correct }),
    })
  }

  function handleKies(id: string) {
    if (ingediend) return
    setGekozenId(id)
  }

  async function handleSubmit() {
    if (!gekozenId || ingediend) return
    const isCorrect = huidigeAntwoorden.find(a => a.id === gekozenId)?.isCorrect ?? false
    const newCorrect = correcteAntwoorden + (isCorrect ? 1 : 0)
    setIngediend(true)
    setCorrecteAntwoorden(newCorrect)

    if (index === vragen.length - 1) {
      await submitVoltooid(newCorrect)
      setKlaar(true)
    }
  }

  function volgende() {
    setIndex(i => i + 1)
    setGekozenId(null)
    setIngediend(false)
  }

  function opnieuw() {
    setIndex(0)
    setGekozenId(null)
    setIngediend(false)
    setCorrecteAntwoorden(0)
    setKlaar(false)
  }

  const scorePct = Math.round((correcteAntwoorden / vragen.length) * 100)

  if (klaar) {
    return (
      <div className="flex flex-col items-center gap-6 py-12">
        <div className="text-6xl">{scorePct >= 70 ? '🎉' : '📚'}</div>
        <h2 className="text-3xl font-bold text-white">Quiz Voltooid!</h2>
        <div className="text-6xl font-bold text-blue-400">{scorePct}%</div>
        <p className="text-gray-400">{correcteAntwoorden} van {vragen.length} vragen correct</p>
        {scorePct >= 70
          ? <p className="text-green-400 font-semibold">Uitstekend gedaan!</p>
          : <p className="text-yellow-400 font-semibold">Probeer het nog eens!</p>
        }
        <div className="flex gap-4 mt-4">
          <button onClick={opnieuw} className="px-6 py-2 bg-slate-700 rounded-lg text-white hover:bg-slate-600">
            Opnieuw
          </button>
          <button onClick={() => router.push('/dashboard')} className="px-6 py-2 bg-blue-600 rounded-lg text-white hover:bg-blue-500">
            Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Voortgangsbalk */}
      <div className="space-y-1">
        <div className="flex justify-between text-sm text-gray-400">
          <span>Vraag {index + 1} van {vragen.length}</span>
          <span>{correcteAntwoorden} correct</span>
        </div>
        <Progress value={((index) / vragen.length) * 100} className="h-2 [&>div]:bg-blue-500" />
      </div>

      {/* Vraag */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <p className="text-xl text-white font-semibold">{huidigeVraag.vraagTekst}</p>
      </div>

      {/* Antwoorden */}
      <div className="grid gap-3">
        {huidigeAntwoorden.map((ant) => {
          let className = 'w-full p-4 rounded-xl border text-left transition-colors '
          if (!ingediend) {
            className += gekozenId === ant.id
              ? 'bg-blue-600 border-blue-400 text-white'
              : 'bg-slate-800 border-slate-700 text-gray-300 hover:bg-slate-700 hover:border-slate-500'
          } else {
            if (ant.isCorrect) className += 'bg-green-900/50 border-green-400 text-green-300'
            else if (gekozenId === ant.id && !ant.isCorrect) className += 'bg-red-900/50 border-red-400 text-red-300'
            else className += 'bg-slate-800 border-slate-700 text-gray-500'
          }
          return (
            <button key={ant.id} onClick={() => handleKies(ant.id)} className={className} disabled={ingediend}>
              {ant.tekst}
            </button>
          )
        })}
      </div>

      {/* Feedback + Knoppen */}
      {!ingediend ? (
        <button
          onClick={handleSubmit}
          disabled={!gekozenId}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl"
        >
          Controleer antwoord
        </button>
      ) : (
        <div className="space-y-3">
          {huidigeAntwoorden.find(a => a.id === gekozenId)?.isCorrect
            ? <p className="text-green-400 font-semibold text-center">Correct!</p>
            : <p className="text-red-400 font-semibold text-center">Niet correct</p>
          }
          {index < vragen.length - 1 && (
            <button onClick={volgende} className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl">
              Volgende vraag
            </button>
          )}
        </div>
      )}
    </div>
  )
}
