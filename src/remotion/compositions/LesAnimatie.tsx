import React from 'react'
import { AbsoluteFill, useCurrentFrame, interpolate, useVideoConfig } from 'remotion'

interface Segment { tekst: string; startFrame: number; duurFrames: number }

interface Props {
  segmenten: Segment[]
  titel: string
}

export const LesAnimatie: React.FC<Props> = ({ segmenten, titel }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const actiefSegment = [...segmenten].reverse().find(s => frame >= s.startFrame)

  const opacity = actiefSegment
    ? interpolate(
        frame - actiefSegment.startFrame,
        [0, 15, actiefSegment.duurFrames - 15, actiefSegment.duurFrames],
        [0, 1, 1, 0],
        { extrapolateRight: 'clamp' }
      )
    : 0

  return (
    <AbsoluteFill style={{ backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(30,58,138,0.2), rgba(20,83,45,0.1))' }} />
      <div style={{ color: '#60a5fa', fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem', zIndex: 10 }}>{titel}</div>
      {actiefSegment && (
        <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: 600, textAlign: 'center', maxWidth: '48rem', zIndex: 10, lineHeight: 1.5, opacity }}>
          {actiefSegment.tekst}
        </div>
      )}
      <div style={{ position: 'absolute', bottom: '2rem', right: '2rem', color: '#374151', fontSize: '0.875rem' }}>
        {Math.floor(frame / fps)}s
      </div>
    </AbsoluteFill>
  )
}
