import { MathUtils } from 'three'
import { roadCenter, roadEnd, roadHalfWidth, roadHeight, roadStart, waterfallX, waterfallZ } from './route'

export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function hash(x: number, z: number) {
  const h = Math.imul(x, 374761393) + Math.imul(z, 668265263)
  return ((Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967295) * 2 - 1
}

export function terrainNoise(x: number, z: number) {
  const ix = Math.floor(x)
  const iz = Math.floor(z)
  const u = MathUtils.smoothstep(x - ix, 0, 1)
  const v = MathUtils.smoothstep(z - iz, 0, 1)
  return MathUtils.lerp(MathUtils.lerp(hash(ix, iz), hash(ix + 1, iz), u),
    MathUtils.lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), u), v)
}

function hill(x: number, z: number, cx: number, cz: number, rx: number, rz: number) {
  return Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2))
}

export function terrainHeight(x: number, z: number) {
  const broad = terrainNoise(x * 0.072, z * 0.052)
  const grit = terrainNoise(x * 0.44, z * 0.37)
  const mountain = 19 * hill(x, z, 21, 27, 15, 35)
    + 24 * hill(x, z, 29, 79, 19, 37)
    + 16 * hill(x, z, -34, 25, 13, 32)
    + 26 * hill(x, z, -40, 95, 18, 28)
  const basin = 7 * hill(x, z, -16, 68, 15, 20)
  const lip = MathUtils.smoothstep(z, waterfallZ - 1, waterfallZ + 1.8)
  const cliff = 18.2 * lip * hill(x, z, waterfallX, waterfallZ + 2, 12, 13)
  const natural = -1.4 + mountain * (0.9 + broad * 0.19) - basin + broad * 1.9 + grit * 0.5 + cliff
  const distance = Math.abs(x - roadCenter(z))
  const width = roadHalfWidth(z)
  const roadside = (1 - MathUtils.smoothstep(distance, width + 0.5, width + 6.6))
    * MathUtils.smoothstep(z, roadStart - 6, roadStart) * (1 - MathUtils.smoothstep(z, roadEnd, roadEnd + 6))
  const roadbed = roadHeight(z) - 0.14 + grit * 0.13 * MathUtils.smoothstep(distance, width, width + 1)
  return MathUtils.lerp(natural, roadbed, roadside)
}