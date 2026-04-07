import React from 'react'
import { Composition } from 'remotion'
import { LesAnimatie } from './compositions/LesAnimatie'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const LesAnimatieAny = LesAnimatie as React.ComponentType<any>

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="LesAnimatie"
      component={LesAnimatieAny}
      durationInFrames={600}
      fps={30}
      width={1280}
      height={720}
      defaultProps={{ segmenten: [], titel: 'Les' }}
    />
  </>
)
