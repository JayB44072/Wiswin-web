import type { PerspectiveCamera, Vector2 } from 'three'

// [progression, orbite (rad), hauteur, distance, visée y, visée z, roulis, focale]
const SHOTS = [
  [0, 0, 9, 14, 0, 0, 0, 45],
  [0.07, 0, 3.2, 3.2, -0.5, -2, 0, 58], // plongée dans la grille
  [0.13, -0.5, 1.6, 4.5, 0, 0, -0.08, 62], // rase-mottes
  [0.22, -0.9, 7, 23, 0, 0, 0, 42], // grand recul sur l’onde
  [0.32, 0.6, 2, 5.5, 0.5, 0, 0.1, 55],
  [0.44, 1.6, 13, 9, -1, 0, 0.25, 55], // au-dessus de la spirale
  [0.52, 2.6, 0, 4.2, 0.5, 0, -0.15, 65], // au cœur de la spirale
  [0.62, 0.3, -1.5, 25, 0.5, 0, 0, 40], // architecture en contre-plongée
  [0.71, -0.15, 0.5, 3.2, 0, -4, 0, 60], // passage sous l’arche
  [0.82, 0.8, 16, 7, -2, 0, -0.1, 48], // plateau vu du ciel
  [0.89, -0.7, 4, 11, -1, 0, 0.08, 45],
  [0.96, 0, 0.5, 3, 0, 0, 0.2, 70], // au milieu des fragments
  [1, 0, 3, 24, 0, 0, 0, 42], // révélation finale
]

export function placeCamera(camera: PerspectiveCamera, p: number, t: number, pointer: Vector2, small: boolean) {
  let s = 0
  while (s < SHOTS.length - 2 && p > SHOTS[s + 1][0]) s++
  const A = SHOTS[s], B = SHOTS[s + 1]
  const x = Math.min(1, Math.max(0, (p - A[0]) / (B[0] - A[0])))
  const q = x * 0.4 + x * x * (3 - 2 * x) * 0.6 // ralentit à chaque plan sans s’arrêter
  const at = (c: number) => A[c] + (B[c] - A[c]) * q
  // léger travelling permanent et parallaxe de la souris
  const mx = Math.abs(pointer.x) > 1 ? 0 : pointer.x, my = Math.abs(pointer.y) > 1 ? 0 : pointer.y
  const orbit = at(1) + Math.sin(t * 0.17) * 0.07 + mx * 0.09
  const dist = at(3) * (small ? 1.2 : 1) + Math.sin(t * 0.23) * 0.35
  camera.position.set(Math.sin(orbit) * dist, at(2) + Math.sin(t * 0.31) * 0.25 + my * 0.6, Math.cos(orbit) * dist)
  camera.lookAt(0, at(4), at(5))
  camera.rotateZ(at(6))
  camera.fov = at(7)
  camera.updateProjectionMatrix()
}