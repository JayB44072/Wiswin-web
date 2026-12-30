// Géométrie pure : chaque fonction place le cube k = i * n + j. Sortie : x y z largeur hauteur rx ry rz
export type Formation = (o: number[], i: number, j: number, n: number, t: number, u: number) => void
const set = (o: number[], ...v: number[]) => { for (let a = 0; a < 8; a++) o[a] = v[a] ?? 0 }
const flat = (i: number, n: number) => (i - (n - 1) / 2) * (17.5 / n)
const size = (n: number) => 13 / n

const grid: Formation = (o, i, j, n, t) =>
  set(o, flat(i, n), -0.4, flat(j, n), size(n), 0.45 + 0.1 * Math.sin(t * 0.6 + i * 0.55 + j * 0.45))

// horizontale, puis diagonale, puis double onde selon l'avancée u
const wave: Formation = (o, i, j, n, t, u) => {
  const x = flat(i, n), z = flat(j, n)
  const a = Math.sin(x * 0.75 - t * 1.3), b = Math.sin((x + z) * 0.55 - t * 1.1)
  const c = 0.65 * (Math.sin(x * 0.8 - t) + Math.sin(z * 0.8 + t * 0.8))
  const y = u < 0.5 ? a + (b - a) * u * 2 : b + (c - b) * (u - 0.5) * 2
  set(o, x, y * 1.7, z, size(n) * 0.9, 0.5, Math.cos(z * 0.6 - t) * 0.2, 0, -Math.cos(x * 0.75 - t * 1.3) * 0.35)
}

const spiral: Formation = (o, i, j, n, t) => {
  const v = (i * n + j) / (n * n), a = v * Math.PI * 8 + t * 0.12, r = 1.6 + v * 6
  set(o, Math.cos(a) * r, v * 9 - 4, Math.sin(a) * r, size(n) * (0.5 + v * 0.5), size(n) * (0.4 + v * 0.6), 0.25, -a, v * 0.3)
}

// colonnes, grande arche, escalier et plateformes suspendues
const architecture: Formation = (o, i, j, n, t) => {
  const k = i * n + j, m = Math.floor(k / 4), M = Math.ceil((n * n) / 4), kind = k % 4
  if (kind === 0) {
    const c = m % 6
    set(o, (c < 3 ? -1 : 1) * (3.8 + (c % 3) * 1.5), -4 + Math.floor(m / 6) * 0.75, -(c % 3) * 1.8, 0.85, 0.68)
  } else if (kind === 1) {
    const a = (Math.PI * m) / (M - 1), r = 5.4 + (m % 2) * 0.55
    set(o, Math.cos(a) * r, -2.5 + Math.sin(a) * r, -4, 0.55, 0.8, 0, 0, a + Math.PI / 2)
  } else if (kind === 2) {
    const s = m % 10
    set(o, (s - 4.5) * 0.85, -4.5 + s * 0.38, 3.5 - Math.floor(m / 10) * 0.85, 0.8, 0.28)
  } else {
    const p = m % 3, q = Math.floor(m / 3)
    set(o, [-3.8, 0, 3.8][p] + ((q % 4) - 1.5) * 0.75, [1, 3.6, 0.4][p] + Math.sin(t * 0.5 + p * 2) * 0.25,
      (Math.floor(q / 4) - 1) * 0.75 - 1, 0.7, 0.22)
  }
}

// plateau en terrasses et murs de labyrinthe, vu de biais
const strategy: Formation = (o, i, j, n) => {
  const x = flat(i, n) * 0.85, z = flat(j, n) * 0.85, level = (Math.floor(i / 3) + Math.floor(j / 3)) % 3
  const wall = (i * 3 + j * 5) % 7 === 0, h = wall ? 2 : (i + j) % 2 ? 0.25 : 0.7
  set(o, x * 0.8 - z * 0.6, level * 1.1 - 2.5 + h / 2, x * 0.6 + z * 0.8, size(n) * 0.85, h, 0, -0.64)
}

// déconstruction : sphère ouverte de fragments
const finale: Formation = (o, i, j, n, t) => {
  const v = (i * n + j + 0.5) / (n * n), y = 1 - 2 * v, r = Math.sqrt(1 - y * y), a = (i * n + j) * 2.39996 + t * 0.08
  set(o, Math.cos(a) * r * 7, y * 5.5, Math.sin(a) * r * 7, size(n) * 0.55, size(n) * 0.55, a, a * 0.5)
}

export const FORMATIONS = [grid, wave, spiral, architecture, strategy, finale]
export const CAMERAS = [[9, 14], [8, 15], [6, 17], [2.5, 16], [10, 14], [2, 19]] // hauteur, distance
// [progression du site, formation] : les paliers répétés laissent la forme se reposer
export const STOPS = [[0, 0], [0.06, 0], [0.18, 1], [0.3, 1], [0.4, 2], [0.5, 2], [0.6, 3], [0.7, 3], [0.8, 4], [0.88, 4], [0.97, 5], [1, 5]]