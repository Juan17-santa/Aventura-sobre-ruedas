import { memo } from 'react'
import { ScenicRoad } from './ScenicRoad'
import { SunsetLighting } from './SunsetLighting'
import { ValleyVegetation } from './ValleyVegetation'
import { Waterfall } from './Waterfall'
import { roadCenter, roadHeight } from './route'

const railStart = 49
const railEnd = 59
const railX = (z: number) => roadCenter(z) - 5.7

const OverlookRail = memo(function OverlookRail() {
  const z = (railStart + railEnd) / 2
  const x = (railX(railStart) + railX(railEnd)) / 2
  const deltaX = railX(railEnd) - railX(railStart)
  const length = Math.hypot(railEnd - railStart, deltaX)
  return (
    <group position={[x, roadHeight(z) - 0.06, z]} rotation-y={Math.atan2(deltaX, railEnd - railStart)}>
      {[-0.5, -0.25, 0, 0.25, 0.5].map(offset => (
        <mesh key={offset} position={[0, 0.35, length * offset]}>
          <boxGeometry args={[0.2, 0.94, 0.23]} />
          <meshStandardMaterial color="#554539" roughness={0.96} />
        </mesh>
      ))}
      {[0.38, 0.70].map(y => (
        <mesh key={y} position={[0.12, y, 0]}>
          <boxGeometry args={[0.15, 0.15, length + 0.22]} />
          <meshStandardMaterial color="#7e6952" roughness={0.96} />
        </mesh>
      ))}
    </group>
  )
})

export function JourneyLandscape({ compact, playing = false, linger = false, reflections = true }: {
  compact: boolean
  playing?: boolean
  linger?: boolean
  reflections?: boolean
}) {
  return (
    <>
      <SunsetLighting compact={compact} reflections={reflections} />
      <ScenicRoad compact={compact} />
      <ValleyVegetation compact={compact} />
      <OverlookRail />
      <Waterfall playing={playing} linger={linger} />
    </>
  )
}