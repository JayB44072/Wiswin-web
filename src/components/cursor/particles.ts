// Réserve fixe de particules : aucune allocation pendant le mouvement.
const pool = Array.from({ length: 70 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0, size: 0, pink: false }))
let next = 0

export function emit(x: number, y: number, vx: number, vy: number, spread: number) {
  const p = pool[next = (next + 1) % pool.length]
  p.x = x + (Math.random() - 0.5) * 8
  p.y = y + (Math.random() - 0.5) * 8
  p.vx = vx + (Math.random() - 0.5) * spread
  p.vy = vy + (Math.random() - 0.5) * spread
  p.life = 1
  p.size = 1 + Math.random() * 2.2
  p.pink = Math.random() < 0.2
}

export function drawParticles(ctx: CanvasRenderingContext2D, dt: number, mark: (x: number, y: number, r: number) => void) {
  for (const p of pool) {
    if (p.life <= 0) continue
    p.life -= 0.028 * dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vx *= 0.93
    p.vy *= 0.93
    ctx.globalAlpha = Math.max(0, p.life) * 0.85
    ctx.fillStyle = p.pink ? '#E04FD8' : '#A884FF'
    ctx.beginPath()
    ctx.arc(p.x, p.y, Math.max(0, p.size * p.life), 0, 7)
    ctx.fill()
    mark(p.x, p.y, 5)
  }
  ctx.globalAlpha = 1
}