// Dessine une photo qui se reconstitue à partir de petits carrés.
// Un seul <canvas> par cadre : aucun élément DOM par carré.
const clamp = (v: number) => Math.min(1, Math.max(0, v))

// Hasard stable : un carré a toujours la même trajectoire, l’effet est donc réversible
const random = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** p : 0 = éparpillée, 1 = reconstituée. margin : débord du canvas autour du cadre. */
export function drawMosaic(canvas: HTMLCanvasElement, img: HTMLImageElement, p: number, margin: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const dpr = Math.min(window.devicePixelRatio, 1.5)
  const width = canvas.offsetWidth, height = canvas.offsetHeight
  if (canvas.width !== Math.round(width * dpr)) {
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)

  const w = width / (1 + margin * 2), h = height / (1 + margin * 2) // taille du cadre
  const left = w * margin, top = h * margin

  // même recadrage que « object-fit: cover »
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const cropX = (img.naturalWidth - w / scale) / 2, cropY = (img.naturalHeight - h / scale) / 2

  const cols = window.innerWidth < 861 ? 8 : 12
  const size = w / cols, rows = Math.ceil(h / size)

  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r * cols + c
    // une vague en diagonale, avec un peu de hasard : les carrés ne partent pas ensemble
    const delay = ((c / cols + r / rows) / 2) * 0.28 + random(k) * 0.17
    const q = clamp((p - delay) / 0.55)
    const e = q * q * (3 - 2 * q)
    const away = 1 - e
    const cw = size, ch = Math.min(size, h - r * size)
    // dispersion vers l’extérieur, depuis le centre de la photo
    const dx = (c + 0.5) / cols - 0.5, dy = (r + 0.5) / rows - 0.5
    const x = left + c * size + cw / 2 + (dx * 0.6 + (random(k + 1) - 0.5) * 0.3) * w * away
    const y = top + r * size + ch / 2 + (dy * 0.45 + (random(k + 2) - 0.5) * 0.25) * h * away
    const zoom = 1 - away * (0.25 + random(k + 3) * 0.4)
    ctx.save()
    ctx.globalAlpha = 0.55 + 0.45 * e
    ctx.translate(x, y)
    ctx.rotate((random(k + 4) - 0.5) * 2 * away)
    ctx.scale(zoom, zoom)
    ctx.drawImage(img, cropX + (c * size) / scale, cropY + (r * size) / scale, cw / scale, ch / scale,
      -cw / 2, -ch / 2, cw + 0.5 - away * 2, ch + 0.5 - away * 2) // joint visible tant que c’est éparpillé
    ctx.restore()
  }
}