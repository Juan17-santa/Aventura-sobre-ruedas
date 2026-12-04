import { memo } from 'react'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'

export const StudioLighting = memo(function StudioLighting() {
  return (
    <>
      <hemisphereLight args={['#dbe6ef', '#536168', 0.42]} />
      <directionalLight position={[-3, 6, 4]} intensity={0.95} color="#fff4e8" />
      <directionalLight position={[4, 3, -4]} intensity={0.65} color="#d5e5f3" />
      <Environment resolution={128} frames={1} environmentIntensity={0.84}>
        <Lightformer intensity={2.7} position={[-1, 5, 1]} target={[0, 0, 0]} scale={[4.8, 7, 1]} />
        <Lightformer intensity={1.15} position={[-5, 2, 2]} target={[0, 0, 0]} scale={[5, 2.5, 1]} />
        <Lightformer intensity={2.15} position={[3, 3, -4]} target={[0, 0, 0]} scale={[5.5, 1.65, 1]} />
        <Lightformer intensity={0.85} position={[0, 1.6, 6]} target={[0, 0, 0]} scale={[4, 2.3, 1]} />
      </Environment>
    </>
  )
})

export const DisplayPlatform = memo(function DisplayPlatform() {
  return (
    <group>
      <mesh position={[0, -0.107, 0]}>
        <cylinderGeometry args={[2.37, 2.29, 0.14, 96]} />
        <meshStandardMaterial color="#131f27" roughness={0.62} metalness={0.32} />
      </mesh>
      <mesh position={[0, -0.024, 0]}>
        <cylinderGeometry args={[2.28, 2.37, 0.048, 96]} />
        <meshStandardMaterial color="#334550" roughness={0.74} metalness={0.19} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[2.371, 2.371, 0.007, 96, 1, true]} />
        <meshStandardMaterial color="#78868b" roughness={0.42} metalness={0.63} />
      </mesh>
    </group>
  )
})

export const StudioShadow = memo(function StudioShadow() {
  return (
    <ContactShadows position={[0, 0.003, 0]} opacity={0.82} blur={2.65}
      color="#0a1016" width={2.4} height={4.25} near={0.003} far={1.18} resolution={256} frames={1} />
  )
})