import { memo, useEffect, useMemo } from 'react'
import { BufferGeometry, Color, Float32BufferAttribute, MathUtils, PlaneGeometry, type Material } from 'three'
import { overlookCurveStart, overlookEdgeDistance, roadCenter, roadEnd, roadHalfWidth, roadHeight, roadStart } from './route'
import { terrainHeight, terrainNoise } from './landscape'

function landscapeGeometry(detail: number) {
  const geometry = new PlaneGeometry(150, 160, detail, detail)
  geometry.rotateX(-Math.PI / 2).translate(0, 0, 52)
  const positions = geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    positions.setY(i, terrainHeight(positions.getX(i), positions.getZ(i)))
  }
  geometry.computeVertexNormals()

  const colors: number[] = []
  const moss = new Color('#52614b')
  const pine = new Color('#263d36')
  const shale = new Color('#807776')
  const gravel = new Color('#807469')
  const color = new Color()
  const normals = geometry.attributes.normal
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const z = positions.getZ(i)
    const y = positions.getY(i)
    const grain = terrainNoise(x * 0.68, z * 0.66)
    const patch = terrainNoise(x * 0.21, z * 0.19)
    const stone = MathUtils.smoothstep(1 - normals.getY(i) + patch * 0.18, 0.12, 0.67)
    const shoulder = 1 - MathUtils.smoothstep(overlookEdgeDistance(x, z), 0.35, 2.35)
    color.copy(moss).lerp(pine, 0.42 + patch * 0.36).lerp(shale, Math.max(stone, MathUtils.smoothstep(y, 16, 29) * 0.53))
    if (z > roadStart) color.lerp(gravel, shoulder * 0.85)
    color.multiplyScalar(0.96 + grain * 0.13)
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return geometry
}

function ridgeGeometry(layer: number, detail: number) {
  const geometry = new PlaneGeometry(420, 120, detail, Math.round(detail / 3))
  geometry.rotateX(-Math.PI / 2).translate(-10, 0, 141 + layer * 45)
  const positions = geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const z = positions.getZ(i)
    const crest = 29 + 17 * Math.sin(x * 0.052 + layer) + 15 * terrainNoise(x * 0.043, layer * 2)
    const ridge = Math.exp(-(((z - 134 - 45 * layer) / 16) ** 2))
    positions.setY(i, -8 + ridge * (crest + layer * 10 + 7 * terrainNoise(x * 0.19, z * 0.1)))
  }
  geometry.computeVertexNormals()
  return geometry
}

function roadStrip(stations: readonly [z: number, left: number, right: number][]) {
  const points: number[] = []
  const indices: number[] = []
  for (const [i, [z, left, right]] of stations.entries()) {
    const x = roadCenter(z)
    const y = roadHeight(z)
    points.push(x + left, y, z, x + right, y, z)
    if (i > 0) {
      const next = i * 2
      indices.push(next - 2, next, next - 1, next - 1, next, next + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function regularStations(to: number, bounds: (z: number) => [left: number, right: number]) {
  const sections = Math.ceil((to - roadStart) * 2)
  return Array.from({ length: sections + 1 }, (_, i): [number, number, number] => {
    const z = MathUtils.lerp(roadStart, to, i / sections)
    return [z, ...bounds(z)]
  })
}

function overlookPavement() {
  const stations = regularStations(overlookCurveStart, z => [-roadHalfWidth(z), roadHalfWidth(z)])
  const arcSegments = 14
  for (let i = 1; i <= arcSegments; i++) {
    const angle = i / arcSegments * Math.PI / 2
    const z = overlookCurveStart + (roadEnd - overlookCurveStart) * Math.sin(angle)
    const halfWidth = roadHalfWidth(overlookCurveStart) * Math.cos(angle)
    stations.push([z, -halfWidth, halfWidth])
  }
  return roadStrip(stations)
}

const stoneDetail: Material['onBeforeCompile'] = (shader) => {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEarth;\nvarying float vSlope;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEarth = position;\nvSlope = 1.0 - normal.y;')
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `
    #include <common>
    varying vec3 vEarth;
    varying float vSlope;
    float earthHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float earthNoise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f*f*(3.0-2.0*f);
      return mix(mix(earthHash(i), earthHash(i+vec2(1.,0.)), f.x),
        mix(earthHash(i+vec2(0.,1.)), earthHash(i+1.), f.x), f.y);
    }
  `).replace('#include <color_fragment>', `
    #include <color_fragment>
    float strata = sin(vEarth.y * (3.12 + earthNoise(vEarth.xz * .18) * .61) + vEarth.x * .41 + vEarth.z * .18
      + earthNoise(vEarth.xz * .56) * 3.1);
    float ledge = smoothstep(.15, .95, strata);
    float stain = earthNoise(vec2(vEarth.x + vEarth.z * .37, vEarth.y) * vec2(1.5, .32));
    float rockFace = smoothstep(.15, .72, vSlope);
    float grain = earthNoise(vEarth.xz * 11.0 + vEarth.y * 2.7);
    diffuseColor.rgb *= (.86 + grain * .19) * mix(.93 + stain * .15, .76 + ledge * .17 + stain * .31, rockFace);
    diffuseColor.rgb += vec3(.044, .035, .028) * ledge * rockFace * stain;
  `)
}

export const ScenicRoad = memo(function ScenicRoad({ compact }: { compact: boolean }) {
  const terrain = useMemo(() => landscapeGeometry(compact ? 112 : 164), [compact])
  const ridges = useMemo(() => [0, 1, 2].map(layer => ridgeGeometry(layer, compact ? 68 : 104)), [compact])
  const pavement = useMemo(overlookPavement, [])
  const edges = useMemo(() => [-1, 1].map(side => roadStrip(regularStations(46, z => {
    const offset = side * (roadHalfWidth(z) - 0.24)
    return [offset - 0.034, offset + 0.034]
  }))), [])

  useEffect(() => () => {
    terrain.dispose()
    ridges.forEach(geometry => geometry.dispose())
  }, [terrain, ridges])

  useEffect(() => () => {
    pavement.dispose()
    edges.forEach(geometry => geometry.dispose())
  }, [pavement, edges])

  return (
    <>
      <mesh geometry={terrain}><meshStandardMaterial vertexColors roughness={1} onBeforeCompile={stoneDetail} /></mesh>
      {ridges.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshStandardMaterial color={['#655b65', '#777080', '#91818c'][i]} roughness={1} />
        </mesh>
      ))}
      <mesh geometry={pavement} position-y={0.016}>
        <meshStandardMaterial color="#424240" roughness={0.96} onBeforeCompile={(shader) => {
          shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPavement;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPavement = position.xz;')
          shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPavement;')
            .replace('#include <color_fragment>', `
              #include <color_fragment>
              vec2 grains = floor(vPavement * 58.0);
              float gravel = fract(sin(dot(grains, vec2(12.9898, 78.233))) * 43758.5453);
              float wear = smoothstep(.28, .85, abs(sin(vPavement.x * 2.38 + sin(vPavement.y * .125) * -7.62)));
              diffuseColor.rgb *= .89 + gravel * .16 + .09 * wear;
            `)
        }} />
      </mesh>
      {edges.map((geometry, i) => (
        <mesh key={i} geometry={geometry} position-y={0.022}><meshStandardMaterial color="#bcb29a" /></mesh>
      ))}
    </>
  )
})