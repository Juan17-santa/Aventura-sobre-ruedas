export const modelParts = {
  body: ['root16', 'root10', 'root3', 'root20'],
  glass: ['root7', 'root11'],
  wheels: ['root0', 'root17', 'root2', 'root14'],
  tires: ['root4', 'root5', 'root18', 'root19'],
  wheelWells: ['root8', 'root9', 'root12', 'root15'],
  trim: ['root1', 'root6', 'root13'],
} as const

export const modelUrl = `${import.meta.env.BASE_URL}models/sports-car-optimized.glb`