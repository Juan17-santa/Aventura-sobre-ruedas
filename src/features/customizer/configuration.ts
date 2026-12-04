export const paints = [
  { label: 'Rojo', color: '#e92736' },
  { label: 'Azul', color: '#2459d4' },
  { label: 'Amarillo', color: '#f5c42d' },
  { label: 'Verde', color: '#18865a' },
  { label: 'Blanco', color: '#e9ebed' },
  { label: 'Negro', color: '#171b22' },
] as const

export const wheels = [
  { label: 'Negro', color: '#171b22' },
  { label: 'Grafito', color: '#434b55' },
  { label: 'Plata', color: '#b2bac4' }
] as const

export const finishes = {
  Brillante: { roughness: 0.22, metalness: 0.14, coat: 0.95 },
  Metálico: { roughness: 0.31, metalness: 0.67, coat: 0.65 },
  Mate: { roughness: 0.8, metalness: 0.04, coat: 0 },
} as const

export type Customization = {
  paint: (typeof paints)[number]['color'] | null
  wheels: (typeof wheels)[number]['color'] | null
  finish: keyof typeof finishes | null
  tint: number
}

export const original: Customization = { paint: null, wheels: null, finish: null, tint: 0 }

export type ViewAction = 'left' | 'right' | 'in' | 'out' | 'reset'
export type ViewCommand = { action: ViewAction; sequence: number }