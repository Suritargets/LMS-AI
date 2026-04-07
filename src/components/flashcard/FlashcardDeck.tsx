'use client'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface Kaart { id: string; voorkant: string; achterkant: string }

interface Props {
  kaarten: Kaart[]
  moduleId: string
}

// Hoisted to avoid new object references on every render
const stylePerspective: React.CSSProperties = { perspective: '1000px' }
const styleBackfaceHidden: React.CSSProperties = { backfaceVisibility: 'hidden' }
const styleAchterkant: React.CSSProperties = { backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }

export function FlashcardDeck({ kaarten, moduleId }: Props) {
  const router = useRouter()
  const [index, setIndex] = useState(0)
  const [omgedraaid, setOmgedraaid] = useState(false)
  const [gezien, setGezien] = useState<Set<string>>(new Set())
  const [afgerond, setAfgerond] = useState(false)

  const huidigeKaart = kaarten[index]

  function draaiOm() { setOmgedraaid(v => !v) }

  function vorige() {
    setIndex(i => Math.max(0, i - 1))
    setOmgedraaid(false)
  }

  const volgende = useCallback(async () => {
    const nieuweGezien = new Set(gezien).add(huidigeKaart.id)
    setGezien(nieuweGezien)
    setOmgedraaid(false)
    if (index < kaarten.length - 1) {
      setIndex(i => i + 1)
    } else if (nieuweGezien.size === kaarten.length && !afgerond) {
      setAfgerond(true)
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId, voltooid: true }),
      })
    }
  }, [gezien, huidigeKaart, index, kaarten.length, moduleId, afgerond])

  if (afgerond) {
    return (
      <div className="flex flex-col items-center gap-8 py-16">
        <div className="text-6xl">🎉</div>
        <h2 className="text-2xl font-bold text-white">Alle kaarten gezien!</h2>
        <p className="text-gray-400">Je hebt de flashcard sessie voltooid.</p>
        <button
          onClick={() => router.push('/dashboard')}
          className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-xl"
        >
          Terug naar dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Voortgang */}
      <div className="text-gray-400 text-sm">{index + 1} / {kaarten.length}</div>

      {/* Kaart met 3D flip animatie */}
      <div
        role="button"
        tabIndex={0}
        aria-pressed={omgedraaid}
        aria-label={omgedraaid ? 'Achterkant zichtbaar — klik om terug te draaien' : 'Voorkant zichtbaar — klik om te draaien'}
        className="w-full max-w-xl h-64 cursor-pointer select-none"
        onClick={draaiOm}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); draaiOm() } }}
        style={stylePerspective}
      >
        <div
          className="relative w-full h-full transition-transform duration-500"
          style={{ transformStyle: 'preserve-3d', transform: omgedraaid ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          {/* Voorkant */}
          <div
            className="absolute inset-0 bg-slate-800 border border-slate-700 rounded-2xl flex items-center justify-center p-8"
            style={styleBackfaceHidden}
          >
            <p className="text-2xl font-bold text-blue-400 text-center">{huidigeKaart.voorkant}</p>
          </div>
          {/* Achterkant */}
          <div
            className="absolute inset-0 bg-slate-800 border border-green-400/30 rounded-2xl flex items-center justify-center p-8"
            style={styleAchterkant}
          >
            <p className="text-lg text-white text-center">{huidigeKaart.achterkant}</p>
          </div>
        </div>
      </div>

      <p className="text-gray-500 text-sm">Klik op de kaart om te draaien</p>

      {/* Navigatie */}
      <div className="flex gap-4">
        <button
          onClick={vorige}
          disabled={index === 0}
          className="px-4 py-2 bg-slate-800 rounded-lg text-gray-300 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ← Vorige
        </button>
        <button
          onClick={volgende}
          className="px-6 py-2 bg-blue-600 rounded-lg text-white hover:bg-blue-500"
        >
          {index < kaarten.length - 1 ? 'Volgende →' : 'Afronden ✓'}
        </button>
      </div>
    </div>
  )
}
