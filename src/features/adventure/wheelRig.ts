import { Group, Mesh, Vector3 } from 'three'
import type { Object3D } from 'three'

const pairs = [
  { rim: 'root0', tire: 'root4', front: true },
  { rim: 'root17', tire: 'root19', front: true },
  { rim: 'root2', tire: 'root5', front: false },
  { rim: 'root14', tire: 'root18', front: false },
] as const

export function rigWheels(model: Object3D, scale: number) {
  model.updateWorldMatrix(true, true)
  const wheels = pairs.flatMap(({ rim, tire, front }) => {
    const rimMesh = model.getObjectByName(rim)
    const tireMesh = model.getObjectByName(tire)
    const parent = tireMesh?.parent
    if (!rimMesh || !(tireMesh instanceof Mesh) || !parent || rimMesh.parent !== parent) return []

    if (!tireMesh.geometry.boundingBox) tireMesh.geometry.computeBoundingBox()
    const bounds = tireMesh.geometry.boundingBox
    if (!bounds) return []
    tireMesh.updateMatrix()
    const box = bounds.clone().applyMatrix4(tireMesh.matrix)
    const center = box.getCenter(new Vector3())
    const radius = box.getSize(new Vector3()).y * scale / 2
    if (radius <= 0) return []

    const steer = new Group()
    const roll = new Group()
    steer.position.copy(center)
    parent.add(steer)
    steer.add(roll)
    roll.attach(rimMesh)
    roll.attach(tireMesh)
    return [{ front, parent, steer, roll, radius, tireMesh, rimMesh }]
  })

  return {
    pose(distance: number, turn: number) {
      for (const wheel of wheels) {
        wheel.steer.rotation.y = wheel.front ? turn : 0
        wheel.roll.rotation.x = distance / wheel.radius
      }
    },
    dispose() {
      for (const { parent, steer, roll, rimMesh, tireMesh } of wheels) {
        steer.rotation.y = 0
        roll.rotation.x = 0
        parent.attach(rimMesh)
        parent.attach(tireMesh)
        steer.removeFromParent()
      }
    },
  }
}