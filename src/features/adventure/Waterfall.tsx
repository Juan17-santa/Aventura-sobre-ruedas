import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferGeometry, DoubleSide, Float32BufferAttribute, MathUtils, UniformsLib, UniformsUtils } from 'three'
import { terrainHeight } from './landscape'
import { waterLevel, waterfallX, waterfallZ } from './route'

const vertex = `
  varying vec2 vWater;
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vWater = uv;
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const common = `
  uniform float uTime;
  varying vec2 vWater;
  varying vec3 vWorld;
  #include <fog_pars_fragment>

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x),
      mix(hash(i+vec2(0.,1.)), hash(i+1.), f.x), f.y);
  }
`

const fallsFragment = common + `
  void main() {
    vec2 uv = vWater;
    float edge = min(uv.x, 1.0 - uv.x);
    float taper = smoothstep(0., .16, edge);
    float threads = noise(vec2(uv.x * 19.0 + sin(uv.y * 13.0) * .3, uv.y * 1.7 - uTime * .7));
    float spray = noise(vec2(uv.x * 37.0, uv.y * 12.0 - uTime * 4.7));
    float foam = smoothstep(.32, .79, threads * .65 + spray * .55);
    vec3 color = mix(vec3(.30, .48, .48), vec3(.88, .91, .83), foam);
    gl_FragColor = vec4(color, taper * (.49 + foam * .48));
    #include <fog_fragment>
    #include <colorspace_fragment>
  }
`

const lakeFragment = common + `
  void main() {
    vec2 p = vWorld.xz;
    vec3 ray = normalize(cameraPosition - vWorld);
    float orientation = 1.0 - max(ray.y, 0.0);
    float ripple = sin(p.y * 2.6 + sin(p.x * .78 - uTime * .93) * 1.7 - uTime * 1.65)
      * .56 + sin(p.x * 3.1 + p.y * 1.24 + uTime * .84) * .44;
    float shine = pow(max(0.0, ripple), 7.0);
    float sunLane = exp(-abs(p.x + 14.0) * .19);
    vec3 color = mix(vec3(.037, .16, .15), vec3(.26, .32, .29), pow(orientation, 3.0));
    color += vec3(.42, .28, .16) * shine * sunLane;
    float d = length((p - vec2(-16.0, 75.9)) * vec2(.75, 1.0));
    float rings = pow(.5 + .5 * sin(d * 8.0 - uTime * 4.0), 5.0);
    float froth = exp(-d * .53) * (.31 + rings * .62) * noise(p * 3.8 + uTime * .24);
    gl_FragColor = vec4(mix(color, vec3(.78, .83, .71), froth), 1.0);
    #include <fog_fragment>
    #include <colorspace_fragment>
  }
`

const mistFragment = common + `
  void main() {
    vec2 p = (vWater - .5) * 2.0;
    float drift = noise(vWater * vec2(5.0, 3.0) + vec2(uTime * .18, -uTime * .13));
    float opacity = exp(-dot(p, p) * 3.8) * (1.0 - smoothstep(.73, 1., max(abs(p.x), abs(p.y))));
    gl_FragColor = vec4(.74, .81, .75, opacity * (.17 + drift * .34));
    #include <fog_fragment>
    #include <colorspace_fragment>
  }
`

function cascadeGeometry(offset: number, width: number) {
  const positions: number[] = []
  const uv: number[] = []
  const indices: number[] = []
  const widthSteps = 7
  const heightSteps = 30
  const top = terrainHeight(waterfallX + offset, waterfallZ + 1.65) + 0.22
  for (let row = 0; row <= heightSteps; row++) {
    const t = row / heightSteps
    for (let col = 0; col <= widthSteps; col++) {
      const s = col / widthSteps
      const x = waterfallX + offset + (s - 0.5) * width * (0.77 + t * t * 0.53) + Math.sin(t * 7 + offset) * 0.15
      const y = MathUtils.lerp(top, waterLevel + 0.02, t)
      const z = waterfallZ + 1.65 - 2.6 * Math.sqrt(t) - 2.1 * t ** 4 - Math.sin(s * Math.PI) * 0.32
      positions.push(x, y, z)
      uv.push(s, t)
      const i = row * (widthSteps + 1) + col
      if (row > 0 && col > 0) indices.push(i - widthSteps - 2, i - 1, i, i - widthSteps - 2, i, i - widthSteps - 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  return geometry
}

export const Waterfall = memo(function Waterfall({ playing, linger }: { playing: boolean; linger: boolean }) {
  const invalidate = useThree(state => state.invalidate)
  const remaining = useRef(0)
  const ripple = useMemo(() => {
    const shaders = [fallsFragment, lakeFragment, mistFragment].map(fragmentShader => ({
      uniforms: UniformsUtils.merge([UniformsLib.fog, { uTime: { value: 0 } }]),
      fog: true,
      vertexShader: vertex,
      fragmentShader,
    }))
    return shaders
  }, [])
  const streams = useMemo(() => [cascadeGeometry(-1.1, 1.9), cascadeGeometry(0.55, 1.65), cascadeGeometry(1.54, 0.65)], [])
  useEffect(() => () => streams.forEach(geometry => geometry.dispose()), [streams])

  useEffect(() => {
    remaining.current = linger ? 3.5 : 0
    if (linger) invalidate()
  }, [invalidate, linger])

  useFrame((_, delta) => {
    if (!playing && remaining.current <= 0) return
    for (const shader of ripple) shader.uniforms.uTime.value += Math.min(delta, 0.08)
    if (!playing) {
      remaining.current -= delta
      if (remaining.current > 0) invalidate()
    }
  })

  return (
    <>
      <mesh position={[waterfallX - 0.25, waterLevel, 66.8]} rotation-x={-Math.PI / 2} scale={[1, 1.12, 1]}>
        <circleGeometry args={[12, 72]} />
        <shaderMaterial {...ripple[1]} />
      </mesh>
      {streams.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <shaderMaterial {...ripple[0]} side={DoubleSide} transparent depthWrite={false} />
        </mesh>
      ))}
      <mesh position={[waterfallX, waterLevel + 1.1, waterfallZ - 3.2]} rotation-y={-0.28}>
        <planeGeometry args={[8.6, 4.6]} />
        <shaderMaterial {...ripple[2]} side={DoubleSide} transparent depthWrite={false} />
      </mesh>
    </>
  )
})