import type { PerspectiveCamera, Vector2 } from 'three'

// [étape, orbite (rad), hauteur, distance, visée y, visée z, roulis, focale]
const SHOTS = [
  [0, 0, 1.2, 21, 0, 0, 0, 45], // face au logo
  [0.5, -0.55, 2, 10, 0, 0, -0.08, 60], // plongée au milieu des cubes
  [1, 0.5, 3, 20, 0, 0, 0, 46], // le ressort
  [1.5, 1.5, 12, 10, -1, 0, 0.2, 55],
  [2, 0.4, 12, 17, -2, 0, 0, 45], // le plateau
  [2.5, 1.2, 2, 9, 0, 0, 0.1, 58],
  [3, 0, 2, 22, 0, 0, 0, 42], // le face-à-face
  [3.5, -0.6, -2, 13, 0.5, 0, 0, 56],
  [4, 0, 1, 20, 0, 0, 0, 42], // l’ordre
  [4.5, 0.7, 12, 10, -1, 0, -0.1, 50],
  [5, 0, 3, 25, 0, 0, 0, 42], // dispersion
]

export function placeCamera(camera: PerspectiveCamera, stage: number, t: number, pointer: Vector2) {
  let s = 0
  while (s < SHOTS.length - 2 && stage > SHOTS[s + 1][0]) s++
  const A = SHOTS[s], B = SHOTS[s + 1]
  const x = Math.min(1, Math.max(0, (stage - A[0]) / (B[0] - A[0])))
  const q = x * 0.4 + x * x * (3 - 2 * x) * 0.6 // ralentit à chaque plan sans s’arrêter
  const at = (c: number) => A[c] + (B[c] - A[c]) * q
  // léger travelling permanent et parallaxe de la souris
  const mx = Math.abs(pointer.x) > 1 ? 0 : pointer.x, my = Math.abs(pointer.y) > 1 ? 0 : pointer.y
  const orbit = at(1) + Math.sin(t * 0.17) * 0.05 + mx * 0.09
  // écran étroit : on recule pour que la structure reste entière
  const narrow = Math.min(1.75, Math.max(1, 0.85 / camera.aspect))
  const dist = (at(3) + Math.sin(t * 0.23) * 0.25) * narrow
  camera.position.set(Math.sin(orbit) * dist, at(2) + Math.sin(t * 0.31) * 0.2 + my * 0.6, Math.cos(orbit) * dist)
  camera.lookAt(0, at(4), at(5))
  camera.rotateZ(at(6))
  camera.fov = at(7)
  camera.updateProjectionMatrix()
}