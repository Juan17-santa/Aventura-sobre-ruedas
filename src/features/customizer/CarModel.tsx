import { useLayoutEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import type { Object3D } from 'three'
import { createSurfaceMaterial } from './carMaterials'
import type { Customization } from './configuration'
import { modelParts, modelUrl } from './modelParts'

const surfaces = ['body', 'glass', 'wheels', 'trim'] as const

export function CarModel({ config, onModel }: {
  config: Customization
  onModel?: (model: Object3D, scale: number) => (() => void)
}) {
  const { scene } = useGLTF(modelUrl, false, true)
  const invalidate = useThree((state) => state.invalidate)
  const { model, materials, origin, scale } = useMemo(() => {
    const model = scene.clone(true)
    const box = new Box3().setFromObject(model)
    const center = box.getCenter(new Vector3())
    const size = box.getSize(new Vector3())
    const scale = 3.8 / Math.max(size.x, size.z)
    const origin = new Vector3(-center.x, -box.min.y, -center.z).multiplyScalar(scale)
    const materials: { apply: (config: Customization) => void; dispose: () => void }[] = []

    model.traverse((object) => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
      const surface = surfaces.find((group) => modelParts[group].some((name) => name === object.name))
      if (surface) {
        const { material, update } = createSurfaceMaterial(object.material, surface, object.name === 'root1')
        materials.push({
          apply: (config) => { object.material = update(config) },
          dispose: () => material.dispose(),
        })
      }
    })

    return { model, materials, origin, scale }
  }, [scene])

  useLayoutEffect(() => {
    for (const { apply } of materials) apply(config)
    invalidate()
  }, [config, invalidate, materials])

  useLayoutEffect(() => onModel?.(model, scale), [model, onModel, scale])

  useLayoutEffect(() => () => {
    for (const { dispose } of materials) dispose()
  }, [materials])

  return (
    <group position={origin} scale={scale}>
      <primitive object={model} dispose={null} />
    </group>
  )
}