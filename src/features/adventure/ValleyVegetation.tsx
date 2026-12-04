import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D, Quaternion, Vector3 } from 'three'
import type { BufferGeometry, InstancedMesh, Material } from 'three'
import { seeded, terrainHeight, terrainNoise } from './landscape'
import { roadCenter, roadHalfWidth, waterfallX, waterfallZ } from './route'

type Instance = {
  position: [number, number, number]
  scale: [number, number, number]
  color: Color
  rotation?: Quaternion
}

function Cluster({ items, type }: { items: Instance[]; type: 'wood' | 'leaves' | 'grass' }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const batch = mesh.current
    if (!batch) return
    const transform = new Object3D()
    for (const [index, item] of items.entries()) {
      transform.position.set(...item.position)
      transform.scale.set(...item.scale)
      transform.quaternion.copy(item.rotation ?? identity)
      transform.updateMatrix()
      batch.setMatrixAt(index, transform.matrix)
      batch.setColorAt(index, item.color)
    }
    batch.instanceMatrix.needsUpdate = true
    if (batch.instanceColor) batch.instanceColor.needsUpdate = true
    batch.computeBoundingSphere()
  }, [items])

  return (
    <instancedMesh key={items.length} ref={mesh} args={[undefined, undefined, items.length]}>
      {type === 'wood' && <cylinderGeometry args={[0.52, 1, 1, 6]} />}
      {type === 'leaves' && <icosahedronGeometry args={[1, 2]} onUpdate={shapeCrown} />}
      {type === 'grass' && <coneGeometry args={[1, 1, 3]} />}
      <meshStandardMaterial roughness={0.97} onBeforeCompile={type === 'leaves' ? leafDetail : undefined} />
    </instancedMesh>
  )
}

const identity = new Quaternion()
const up = new Vector3(0, 1, 0)

const leafDetail: Material['onBeforeCompile'] = (shader) => {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCanopy;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCanopy = position;')
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCanopy;')
    .replace('#include <color_fragment>', `
      #include <color_fragment>
      vec3 surface = vCanopy * vec3(19., 15., 19.);
      float leaves = sin(surface.x + sin(surface.y * .78)) * sin(surface.y + cos(surface.z * .91)) * cos(surface.z);
      float canopy = sin(vCanopy.x * 5.0 + vCanopy.y * 7.0) * cos(vCanopy.z * 4.0);
      diffuseColor.rgb *= .95 + leaves * .13 + canopy * .12;
      diffuseColor.rgb += vec3(.04, .05, .023) * smoothstep(.24, .91, leaves);
    `)
}

function shapeCrown(geometry: BufferGeometry) {
  if (geometry.userData.shaped) return
  geometry.userData.shaped = true
  const positions = geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i)
    const z = positions.getZ(i)
    const radius = 1 + 0.12 * terrainNoise(x * 4 + y * 3, z * 5 - y * 2) + 0.065 * Math.sin(x * 8.9 + y * 6.4) * Math.cos(z * 8.4)
    positions.setXYZ(i, x * radius, y * radius, z * radius)
  }
  geometry.computeBoundingSphere()
}

function planting(compact: boolean) {
  const random = seeded(2207)
  const wood: Instance[] = []
  const leaves: Instance[] = []
  const grass: Instance[] = []
  const barks = ['#44372e', '#554738', '#655449'].map(value => new Color(value))
  const canopy = ['#263e35', '#385143', '#43583e', '#506448', '#64704c'].map(value => new Color(value))
  const grasses = ['#777849', '#4f633f', '#8a8154', '#656b44'].map(value => new Color(value))
  const pick = (palette: Color[]) => palette[Math.floor(random() * palette.length)]

  function limb(from: Vector3, to: Vector3, thickness: number, color: Color) {
    const axis = to.clone().sub(from)
    wood.push({
      position: from.clone().lerp(to, 0.5).toArray(),
      scale: [thickness, axis.length(), thickness],
      color,
      rotation: new Quaternion().setFromUnitVectors(up, axis.normalize()),
    })
  }

  for (let i = 0; i < (compact ? 215 : 365); i++) {
    const z = -16 + random() * 121
    const side = random() < 0.55 ? -1 : 1
    const offset = 5.0 + Math.pow(random(), 1.5) * 34
    const x = roadCenter(z) + side * offset
    const y = terrainHeight(x, z)
    const height = 2.1 + random() ** 1.6 * 5
    const corridor = side < 0 && z > 47 && z < waterfallZ + 5 && x > waterfallX - 4
    if (offset < roadHalfWidth(z) + 2.4 || y < -3.1 || corridor || (z > 45 && z < 63 && offset < 10)) continue
    if (terrainNoise(x * 0.13, z * 0.13) < -0.37) continue

    const base = new Vector3(x, y - 0.15, z)
    const top = new Vector3(x + (random() - 0.5) * 0.44, y + height * 0.88, z + (random() - 0.5) * 0.44)
    const bark = pick(barks)
    limb(base, top, height * 0.034, bark)
    const spread = height * (0.19 + random() * 0.085)
    const phase = random() * Math.PI * 2
    const tiers = compact ? 4 : 5
    for (let tier = 0; tier < tiers; tier++) {
      const direction = tier * 2.40 + phase
      const t = tier / tiers
      const extent = spread * (1.12 - t * 0.82) * (0.72 + random() * 0.44)
      const start = base.clone().lerp(top, 0.39 + 0.55 * t)
      const end = start.clone().add(new Vector3(Math.cos(direction) * extent, height * 0.11, Math.sin(direction) * extent))
      limb(start, end, height * (0.017 - t * 0.008), bark)
      leaves.push({
        position: end.toArray(),
        scale: [extent * 1.26, height * (0.10 + random() * 0.08), extent * (0.82 + random() * 0.51)],
        color: pick(canopy),
        rotation: new Quaternion().setFromAxisAngle(up, direction),
      })
    }
    leaves.push({ position: top.toArray(), scale: [spread * 0.6, height * 0.18, spread * 0.65], color: pick(canopy) })
  }

  for (let i = 0; i < (compact ? 175 : 360); i++) {
    const z = -16 + random() * 102
    const side = random() < 0.5 ? -1 : 1
    const x = roadCenter(z) + side * (roadHalfWidth(z) + 0.5 + random() ** 2 * 9)
    const y = terrainHeight(x, z)
    if (y < -3.1 || (z > 52 && z < 60 && Math.abs(x - roadCenter(z)) < 6.4)) continue
    if (i % 4 === 0) {
      const radius = 0.22 + random() * 0.67
      leaves.push({ position: [x, y + radius * 0.45, z], scale: [radius, radius * 0.63, radius * 0.87], color: pick(canopy) })
    } else {
      for (let blade = 0; blade < 3; blade++) {
        const height = 0.13 + random() * 0.34
        grass.push({
          position: [x + (blade - 1) * 0.13, y + height * 0.41, z + (random() - 0.5) * 0.24],
          scale: [height * 0.24, height, height * 0.13],
          color: pick(grasses),
          rotation: new Quaternion().setFromAxisAngle(new Vector3(0.6, 0.3, 1).normalize(), (blade - 1) * 0.4),
        })
      }
    }
  }
  return { wood, leaves, grass }
}

export const ValleyVegetation = memo(function ValleyVegetation({ compact }: { compact: boolean }) {
  const { wood, leaves, grass } = useMemo(() => planting(compact), [compact])
  return (
    <>
      <Cluster items={wood} type="wood" />
      <Cluster items={leaves} type="leaves" />
      <Cluster items={grass} type="grass" />
    </>
  )
})