import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Spherical, Vector3 } from 'three'
import { CarModel } from './CarModel'
import { DisplayPlatform, StudioLighting, StudioShadow } from './Studio'
import type { Customization, ViewCommand } from './configuration'

type Props = { config: Customization; view: ViewCommand; reduceMotion: boolean; ready: boolean; onReady: (ready: boolean) => void }

const target: [number, number, number] = [0, 0.45, 0]
const minimumDistance = 3.45

function CameraControls({ view, reduceMotion }: Pick<Props, 'view' | 'reduceMotion'>) {
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const { camera, size, invalidate } = useThree()
  const baseDistance = 6.3 * Math.max(1, 1.04 / (size.width / size.height))

  useEffect(() => {
    camera.position.copy(new Vector3(0.75, 0.34, 1).normalize().multiplyScalar(baseDistance).add(new Vector3(...target)))
    controls.current?.update()
    invalidate()
  }, [baseDistance, camera, invalidate])

  useEffect(() => {
    const orbit = controls.current
    if (!orbit || !view.sequence) return
    if (view.action === 'reset') {
      camera.position.copy(new Vector3(0.75, 0.34, 1).normalize().multiplyScalar(baseDistance).add(orbit.target))
    } else {
      const offset = new Spherical().setFromVector3(camera.position.clone().sub(orbit.target))
      if (view.action === 'left') offset.theta -= Math.PI / 6
      if (view.action === 'right') offset.theta += Math.PI / 6
      if (view.action === 'in') offset.radius = Math.max(minimumDistance, offset.radius * 0.82)
      if (view.action === 'out') offset.radius = Math.min(baseDistance * 1.55, offset.radius / 0.82)
      camera.position.setFromSpherical(offset).add(orbit.target)
    }
    orbit.update()
    invalidate()
  }, [baseDistance, camera, invalidate, view])

  return <OrbitControls ref={controls} target={target} enablePan={false} enableDamping={!reduceMotion}
    minDistance={minimumDistance} maxDistance={baseDistance * 1.55} maxPolarAngle={Math.PI / 2 - 0.055} minPolarAngle={0.29} />
}

function LoadingIndicator() {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 grid place-content-center text-center" role="status">
      <span>Preparando vista 3D</span>
      <span aria-hidden="true" className="mx-auto mt-3 h-px w-24 bg-sun motion-safe:animate-pulse" />
    </div>
  )
}

export default function CarScene({ config, view, reduceMotion, ready, onReady }: Props) {
  return (
    <>
      {!ready && <LoadingIndicator />}
      <Canvas data-lenis-prevent className="[touch-action:pan-y_pinch-zoom]!" frameloop="demand" dpr={[1, 1.5]} camera={{ fov: 37, near: 0.08, far: 70 }}
        fallback={<p className="grid h-full place-items-center p-6 text-center">La vista 3D requiere WebGL.</p>}>
        <StudioLighting />
        <DisplayPlatform />
        <CameraControls view={view} reduceMotion={reduceMotion} />
        <Suspense fallback={null}>
          <CarModel config={config} />
          <StudioShadow />
          <SceneReady onReady={onReady} />
        </Suspense>
      </Canvas>
    </>
  )
}

function SceneReady({ onReady }: { onReady: Props['onReady'] }) {
  useEffect(() => onReady(true), [onReady])
  return null
}