import { Environment, Lightformer } from '@react-three/drei'
import { BackSide } from 'three'

const skyVertex = `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const skyFragment = `
  varying vec3 vDirection;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float smoothedNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
      mix(hash(i + vec2(0,1)), hash(i + 1.0), f.x), f.y);
  }

  void main() {
    vec3 ray = normalize(vDirection);
    vec3 sun = normalize(vec3(-.34, .255, .93));
    float height = max(0.0, ray.y);
    float alignment = max(dot(ray, sun), 0.0);
    vec3 haze = vec3(.70, .353, .216);
    vec3 zenith = vec3(.16, .22, .38);
    vec3 sky = mix(haze, zenith, smoothstep(.02, .72, height));
    sky += vec3(.62, .30, .095) * pow(alignment, 22.0);
    sky += vec3(.4, .18, .04) * pow(alignment, 185.0);
    float disk = smoothstep(.99972, .99982, alignment);
    vec2 uv = vec2(atan(ray.x, ray.z) * 5.0 + ray.y * 2.0, ray.y * 30.0);
    float grain = smoothedNoise(uv) * .64 + smoothedNoise(uv * 2.05) * .26 + smoothedNoise(uv * 4.3) * .10;
    float cloud = smoothstep(.54, .73, grain) * smoothstep(.04, .22, height) * (1.0 - smoothstep(.53, .88, height));
    vec3 cloudLight = mix(vec3(.45, .31, .37), vec3(.95, .48, .27), pow(alignment, 11.0));
    sky = mix(sky, cloudLight, cloud * .52);
    gl_FragColor = vec4(mix(sky, vec3(1.0, .91, .65), disk), 1.0);
    #include <colorspace_fragment>
  }
`

export function SunsetLighting({ reflections, compact }: { reflections: boolean; compact: boolean }) {
  return (
    <>
      <fogExp2 attach="fog" args={['#c39b90', 0.0095]} />
      <mesh frustumCulled={false}>
        <sphereGeometry args={[315, 32, 16]} />
        <shaderMaterial side={BackSide} depthWrite={false} toneMapped={false}
          vertexShader={skyVertex} fragmentShader={skyFragment} />
      </mesh>
      <hemisphereLight args={['#cad8ff', '#88705e', 1.28]} />
      <directionalLight position={[-24, 18, 67]} color="#ffe0af" intensity={2.35} />
      <directionalLight position={[18, 9, -15]} color="#d7e3ff" intensity={0.57} />
      {reflections && (
        <Environment frames={1} resolution={compact ? 64 : 128} environmentIntensity={0.64}>
          <Lightformer form="rect" color="#fff1dc" intensity={2.8} position={[-4, 6, 5]} target={[0, 0, 0]} scale={[9, 4, 1]} />
          <Lightformer form="rect" color="#bfcfeb" intensity={1.9} position={[2, 8, -3]} target={[0, 0, 0]} scale={[12, 7, 1]} />
          <Lightformer form="rect" color="#fff8ef" intensity={1.15} position={[6, 2.5, 3]} target={[0, 0, 0]} scale={[7, 2, 1]} />
        </Environment>
      )}
    </>
  )
}