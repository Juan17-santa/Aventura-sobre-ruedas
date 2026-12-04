import { MathUtils } from 'three'

export const arrival = 59.75
export const duration = 17.5
export const roadStart = -17
export const roadEnd = 63
export const overlookCurveStart = 59
export const waterfallX = -16
export const waterfallZ = 79
export const waterLevel = -3.35

export function roadCenter(z: number) {
  return 3.2 * Math.sin(z * 0.125)
}

export function roadSlope(z: number) {
  return 0.4 * Math.cos(z * 0.125)
}

export function roadHeading(z: number) {
  return Math.atan(roadSlope(z))
}

export function roadHeight(z: number) {
  return 0.49 * Math.sin(z * 0.073) + 0.013 * z
}

export function roadHalfWidth(z: number) {
  return 3.05 + 2.05 * MathUtils.smoothstep(z, 46, 54)
}

export function overlookEdgeDistance(x: number, z: number) {
  const lateral = x - roadCenter(z)
  if (z <= overlookCurveStart) return Math.abs(lateral) - roadHalfWidth(z)
  const width = roadHalfWidth(overlookCurveStart)
  const lengthwise = (z - overlookCurveStart) * width / (roadEnd - overlookCurveStart)
  return Math.hypot(lateral, lengthwise) - width
}

const step = 0.25
const samples = [0]
for (let z = step; z <= arrival; z += step) {
  samples.push(samples[samples.length - 1] + step * Math.hypot(1, roadSlope(z - step / 2), 0.013 + 0.03577 * Math.cos((z - step / 2) * 0.073)))
}

const length = samples[samples.length - 1]

export function journeyPose(time: number) {
  const t = MathUtils.clamp((time - 1.25) / 13.7, 0, 1)
  const distance = length * (t - Math.sin(2 * Math.PI * t) / (2 * Math.PI))
  let low = 0
  let high = samples.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (samples[middle] <= distance) low = middle
    else high = middle
  }
  const z = step * (low + (distance - samples[low]) / (samples[high] - samples[low]))
  const turn = (roadHeading(z + 1.2) - roadHeading(z)) * (1 - MathUtils.smoothstep(z, 49, arrival))
  return { distance, z, turn }
}