import { Component, Suspense, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { MathUtils, Vector3 } from 'three'
import type { Group, Object3D } from 'three'
import { CarModel } from '../customizer/CarModel'
import { modelUrl } from '../customizer/modelParts'
import type { Customization } from '../customizer/configuration'
import { JourneyLandscape } from './JourneyLandscape'
import { duration, journeyPose, roadCenter, roadHeading, roadHeight } from './route'
import { terrainHeight } from './landscape'
import { rigWheels } from './wheelRig'

export type AdventureSceneProps = {
  config: Customization
  playing: boolean
  completed: boolean
  linger: boolean
  onReady: () => void
  onFinish: () => void
  onError: () => void
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    if (error.message.includes(modelUrl)) useGLTF.clear(modelUrl)
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

const shots = [
  { time: 0, position: new Vector3(4.5, 1.85, 5.2), aim: new Vector3(0, 0.55, 0.15) },
  { time: 2.5, position: new Vector3(5.8, 2.15, 3.4), aim: new Vector3(0, 0.62, 0.5) },
  { time: 6.0, position: new Vector3(5.5, 3.15, -4.9), aim: new Vector3(-0.4, 0.83, 1.4) },
  { time: 9.6, position: new Vector3(4.8, 6.6, -10.1), aim: new Vector3(-1.6, 1.5, 4.4) },
  { time: 13.0, position: new Vector3(2.7, 3.6, -7.0), aim: new Vector3(-1.4, 0.9, 3.4) },
  { time: 15.0, position: new Vector3(1.2, 3.1, -8.3), aim: new Vector3(-3.6, 1.4, 7.1) },
  { time: duration, position: new Vector3(1.35, 3.9, -10.05), aim: new Vector3(-5.3, 1.65, 10.1) },
]

const shadowVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`
const shadowFragment = `
  varying vec2 vUv;
  void main() {
    float falloff = exp(-dot((vUv - .5) * 2., (vUv - .5) * 2.) * 3.5);
    gl_FragColor = vec4(.035, .030, .041, falloff * .81 * (1. - smoothstep(.40, .5, max(abs(vUv.x - .5), abs(vUv.y - .5)))));
  }
`

function Cinematography({ config, playing, completed, onReady, onFinish }: Omit<AdventureSceneProps, 'onError' | 'linger'>) {
  const car = useRef<Group>(null)
  const wheels = useRef<ReturnType<typeof rigWheels> | null>(null)
  const elapsed = useRef(0)
  const newPlaybackFrame = useRef(true)
  const cameraOffset = useRef(new Vector3())
  const cameraTarget = useRef(new Vector3())
  const { camera, size, invalidate } = useThree()
  const framing = Math.max(1, 1.38 / (size.width / Math.max(1, size.height)))

  const onModel = useCallback((model: Object3D, scale: number) => {
    const rig = rigWheels(model, scale)
    wheels.current = rig
    return () => {
      rig.dispose()
      wheels.current = null
    }
  }, [])

  function pose(time: number) {
    if (!car.current) return
    const { z, distance, turn } = journeyPose(time)
    const x = roadCenter(z)
    const y = roadHeight(z)
    car.current.position.set(x, y + 0.026, z)
    car.current.rotation.set(-Math.atan2(roadHeight(z + 0.25) - roadHeight(z - 0.25), 0.5), roadHeading(z), 0, 'YXZ')
    wheels.current?.pose(distance, turn)

    const next = shots.findIndex((shot) => shot.time >= time && shot.time > 0)
    const from = shots[next - 1]
    const to = shots[next]
    const blend = MathUtils.smootherstep(time, from.time, to.time)
    const offset = cameraOffset.current.copy(from.position).lerp(to.position, blend).multiplyScalar(framing)
    const aim = cameraTarget.current.copy(from.aim).lerp(to.aim, blend)
    const cameraX = x + offset.x
    const cameraZ = z + offset.z
    camera.position.set(cameraX, Math.max(y + offset.y, terrainHeight(cameraX, cameraZ) + 1.5), cameraZ)
    camera.lookAt(x + aim.x, y + aim.y, z + aim.z)
  }

  useLayoutEffect(() => {
    pose(completed ? duration : elapsed.current)
    invalidate()
  })

  useEffect(() => { onReady() }, [onReady])

  useLayoutEffect(() => {
    newPlaybackFrame.current = true
  }, [playing])

  useFrame((_, delta) => {
    if (!playing || elapsed.current >= duration) return
    if (!newPlaybackFrame.current) elapsed.current = Math.min(duration, elapsed.current + delta)
    newPlaybackFrame.current = false
    pose(elapsed.current)
    if (elapsed.current === duration) onFinish()
  })

  return (
    <group ref={car}>
      <mesh position={[0.12, 0.006, -0.23]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[3.45, 5.15]} />
        <shaderMaterial vertexShader={shadowVertex} fragmentShader={shadowFragment} transparent depthWrite={false} />
      </mesh>
      <CarModel config={config} onModel={onModel} />
    </group>
  )
}

function ContextMonitor({ onError }: Pick<AdventureSceneProps, 'onError'>) {
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onError)
    return () => canvas.removeEventListener('webglcontextlost', onError)
  }, [canvas, onError])
  return null
}

function Landscape({ playing, linger }: Pick<AdventureSceneProps, 'playing' | 'linger'>) {
  const narrow = useThree(state => state.size.width < 560)
  const limitedCpu = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
  const compact = narrow || limitedCpu
  return <JourneyLandscape compact={compact} playing={playing} linger={linger} />
}

export default function AdventureScene({ onError, linger, ...props }: AdventureSceneProps) {
  return (
    <SceneBoundary onError={onError}>
      <Canvas frameloop={props.playing ? 'always' : 'demand'} dpr={[1, 1.35]}
        camera={{ fov: 44, near: 0.12, far: 405 }}>
        <ContextMonitor onError={onError} />
        <Suspense fallback={null}>
          <Landscape playing={props.playing} linger={linger} />
          <Cinematography {...props} />
        </Suspense>
      </Canvas>
    </SceneBoundary>
  )
}