// Lit le logo officiel et en déduit une couleur, un relief et une présence par cube.
export interface LogoData {
  rgb: Float32Array // 3 valeurs sRGB (0 à 1) par cube
  relief: Float32Array // avancée du cube vers l’avant
  alive: Uint8Array // 0 = hors du carré arrondi du logo
}

const SIZE = 960
const CROP = 32 // marge noire du fichier 1024 × 1024
const RADIUS = 0.23 // coins arrondis, en fraction du côté

export function emptyLogo(n: number): LogoData {
  return { rgb: new Float32Array(n * n * 3), relief: new Float32Array(n * n), alive: new Uint8Array(n * n).fill(1) }
}

export function loadLogo(src: string, n: number, into: LogoData, onReady: () => void) {
  const img = new Image()
  img.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = SIZE
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    const inner = img.width * (1 - (2 * CROP) / 1024)
    const start = (img.width * CROP) / 1024
    ctx.drawImage(img, start, start, inner, inner, 0, 0, SIZE, SIZE)
    const px = ctx.getImageData(0, 0, SIZE, SIZE).data
    const cell = SIZE / n

    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { // i : colonne, j : ligne
      const k = i * n + j
      // moyenne du centre de la case : couleurs franches, bords adoucis
      let r = 0, g = 0, b = 0, count = 0
      for (let y = Math.floor((j + 0.2) * cell); y < (j + 0.8) * cell; y += 2)
        for (let x = Math.floor((i + 0.2) * cell); x < (i + 0.8) * cell; x += 2) {
          const p = (y * SIZE + x) * 4
          r += px[p]; g += px[p + 1]; b += px[p + 2]; count++
        }
      r /= count * 255; g /= count * 255; b /= count * 255
      into.rgb.set([r, g, b], k * 3)
      // blanc et or en saillie, violet au fond
      const white = Math.min(r, g, b), gold = Math.max(0, r - b)
      into.relief[k] = white * 0.9 + gold * 0.45
      const u = (i + 0.5) / n, v = (j + 0.5) / n
      const cx = Math.max(RADIUS - u, 0, u - (1 - RADIUS)), cy = Math.max(RADIUS - v, 0, v - (1 - RADIUS))
      into.alive[k] = Math.hypot(cx, cy) <= RADIUS ? 1 : 0
    }
    onReady()
  }
  img.src = src
}