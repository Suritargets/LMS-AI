'use client'
import { Player, type PlayerRef } from '@remotion/player'
import { LesAnimatie } from '@/remotion/compositions/LesAnimatie'
import { useEffect, useRef, useCallback } from 'react'

interface Segment { tekst: string; startFrame: number; duurFrames: number }

interface Props {
  segmenten: Segment[]
  titel: string
  duurSec: number
  onEinde: () => void
}

export function RemotionPlayer({ segmenten, titel, duurSec, onEinde }: Props) {
  const playerRef = useRef<PlayerRef>(null)
  const actiefSegmentRef = useRef<number>(-1)

  const spreekSegment = useCallback((segment: Segment) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(segment.tekst)
    utt.lang = 'nl-NL'
    utt.rate = 0.95
    window.speechSynthesis.speak(utt)
  }, [])

  useEffect(() => {
    const player = playerRef.current
    if (!player) return

    function handleTimeUpdate() {
      const frame = player!.getCurrentFrame()
      const segmentIndex = [...segmenten].map((s, i) => ({ s, i })).filter(({ s }) => frame >= s.startFrame).pop()?.i ?? -1
      if (segmentIndex !== actiefSegmentRef.current && segmentIndex >= 0) {
        actiefSegmentRef.current = segmentIndex
        spreekSegment(segmenten[segmentIndex])
      }
    }

    function handleEnded() {
      window.speechSynthesis?.cancel()
      onEinde()
    }

    player.addEventListener('timeupdate', handleTimeUpdate)
    player.addEventListener('ended', handleEnded)

    return () => {
      player.removeEventListener('timeupdate', handleTimeUpdate)
      player.removeEventListener('ended', handleEnded)
      window.speechSynthesis?.cancel()
    }
  }, [segmenten, spreekSegment, onEinde])

  return (
    <div className="rounded-xl overflow-hidden border border-slate-700">
      <Player
        ref={playerRef}
        component={LesAnimatie}
        inputProps={{ segmenten, titel }}
        durationInFrames={duurSec * 30}
        fps={30}
        compositionWidth={1280}
        compositionHeight={720}
        style={{ width: '100%', aspectRatio: '16/9' }}
        controls
      />
    </div>
  )
}
