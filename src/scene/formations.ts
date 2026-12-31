// Géométrie pure : chaque fonction place le cube (i, j).
// Sortie o : x y z, largeur hauteur profondeur, rx ry rz
import type { LogoData } from './logoColors'

export type Formation = (o: number[], i: number, j: number, n: number, t: number, logo: LogoData) => void

const set = (o: number[], x: number, y: number, z: number, w: number, h: number, d = w, rx = 0, ry = 0, rz = 0) => {
  o[0] = x; o[1] = y; o[2] = z; o[3] = w; o[4] = h; o[5] = d; o[6] = rx; o[7] = ry; o[8] = rz
}

export const LOGO_WIDTH = 11 // largeur du logo en unités 3D
const YAW = -0.32 // léger pivot : on voit la tranche des cubes

// 1. Accueil : le logo, en relief
const emblem: Formation = (o, i, j, n, t, logo) => {
  const k = i * n + j, cell = LOGO_WIDTH / n
  const x = (i - (n - 1) / 2) * cell
  const y = ((n - 1) / 2 - j) * cell
  const z = logo.relief[k] * 0.75 + Math.sin(t * 0.9 - (i + j) * 0.28) * 0.07
  const s = logo.alive[k] ? cell * 0.95 : 0
  set(o, x * Math.cos(YAW) + z * Math.sin(YAW), y, z * Math.cos(YAW) - x * Math.sin(YAW), s, s, s * 1.5, 0, YAW)
}

// 2. Concept : une colonnade ouverte, comme un monument que l’on traverse
const colonnade: Formation = (o, i, j, n, t) => {
  const pillars = 8
  const pillar = Math.floor((i / n) * pillars), side = pillar % 2 ? 1 : -1
  const depth = Math.floor(pillar / 2) // quatre paires de piliers, de plus en plus loin
  const across = (i % Math.max(1, Math.floor(n / pillars))) * 0.42
  const size = 9 / n
  set(o, side * (10 + across - depth * 0.6), (j / (n - 1)) * 11 - 6 + Math.sin(t * 0.5 + depth) * 0.12, -1 - depth * 4, size, size, size, 0, side * -0.3)
}

// 3. Jeux : un plateau stratégique avec des blocs de différentes hauteurs
const board: Formation = (o, i, j, n) => {
  const cell = 14 / n
  const x = (i - (n - 1) / 2) * cell, z = (j - (n - 1) / 2) * cell
  const wall = (Math.floor(i / 2) * 3 + Math.floor(j / 2) * 5) % 7 === 0
  const h = wall ? 1.7 : (Math.floor(i / 2) + Math.floor(j / 2)) % 2 ? 0.25 : 0.6
  set(o, x * 0.8 - z * 0.6, h / 2 - 3, x * 0.6 + z * 0.8, cell * 0.88, h, cell * 0.88, 0, -0.64)
}

// 4. Compétition : deux blocs face à face
const duel: Formation = (o, i, j, n, t) => {
  const side = i < n / 2 ? -1 : 1
  const col = i < n / 2 ? i : n - 1 - i // 0 = bord extérieur
  const half = Math.floor(n / 2)
  const tip = col / Math.max(1, half - 1) // 1 = front de l’affrontement
  const y = (j - (n - 1) / 2) * (10 / n) * (1 - tip * 0.45)
  const push = Math.sin(t * 1.4 - tip * 3) * 0.3 * tip
  const x = side * (8.6 - tip * 7 - Math.abs(y) * 0.12 * -1 - push)
  const size = 9 / n
  set(o, x, y, Math.sin(j * 0.7 + i * 0.4) * 0.7 * tip, size, size * (1 - tip * 0.3), size, 0, side * -0.35, side * tip * 0.3)
}

// 5. Valeurs : quatre anneaux ordonnés
const harmony: Formation = (o, i, j, n, t) => {
  const ring = Math.floor((i / n) * 4), per = Math.ceil(n / 4) * n
  const a = (((i % Math.ceil(n / 4)) * n + j) / per) * Math.PI * 2 + t * 0.05 * (ring % 2 ? -1 : 1)
  const r = 3 + ring * 1.7
  set(o, Math.cos(a) * r, Math.sin(a) * r * 0.82, -ring * 0.6, 0.34, 0.34, 0.34, 0, 0, a)
}

// 6. Appel final et pied de page : décomposition
const dissolve: Formation = (o, i, j, n, t) => {
  const k = i * n + j
  const v = (k + 0.5) / (n * n), y = 1 - 2 * v, r = Math.sqrt(1 - y * y), a = k * 2.39996 + t * 0.06
  const far = 8 + (k % 7) * 0.7
  const size = (5 / n) * (0.5 + (k % 5) * 0.18)
  set(o, Math.cos(a) * r * far, y * 7, Math.sin(a) * r * far, size, size, size, a, a * 0.5)
}

export const FORMATIONS = [emblem, colonnade, board, duel, harmony, dissolve]