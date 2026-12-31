import { gsap } from '../../motion/gsap'
import { readContext } from './context'
import { drawParticles, emit } from './particles'

const VIOLET = '#8655F5', LAVENDER = '#C8B5FF', PINK = '#E04FD8', RED = '#E5484D'
const TAU = Math.PI * 2, N = 44 // points du contour liquide

export function startCursor(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  // aura pré-dessinée une seule fois
  const aura = document.createElement('canvas')
  aura.width = aura.height = 128
  const a2 = aura.getContext('2d')!
  const glow = a2.createRadialGradient(64, 64, 0, 64, 64, 64)
  glow.addColorStop(0, 'rgba(134,85,245,0.55)')
  glow.addColorStop(1, 'rgba(134,85,245,0)')
  a2.fillStyle = glow
  a2.fillRect(0, 0, 128, 128)

  // ressort : donne le dépassement puis le retour, sans saut
  const spring = (k: number, damping: number) => {
    const s = { v: 0, speed: 0, to: 0, step(dt: number) { s.speed = (s.speed + (s.to - s.v) * k * dt) * Math.pow(damping, dt); s.v += s.speed * dt; return s.v } }
    return s
  }
  const stretch = spring(0.16, 0.72), squash = spring(0.22, 0.7), radius = spring(0.12, 0.72)
  const press = spring(0.3, 0.62), env = spring(0.1, 0.72), beam = spring(0.18, 0.66), show = spring(0.14, 0.74)
  radius.v = radius.to = 17

  let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, angle = 0, moved = 0, shake = 0, frame = 0, inside = false
  let cx = 0, cy = 0, hw = 40, hh = 20 // centre et demi-taille du bouton enveloppé
  let current = readContext(null)
  const trail = Array.from({ length: 12 }, () => ({ x: 0, y: 0 }))
  const ripples: { x: number; y: number; life: number }[] = []
  let box = [0, 0, 0, 0] // zone à effacer
  const mark = (px: number, py: number, r: number) => {
    box = [Math.min(box[0], px - r), Math.min(box[1], py - r), Math.max(box[2], px + r), Math.max(box[3], py + r)]
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio, 2)
    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  const tick = (time: number, delta: number) => {
    const dt = Math.min(3, delta / 16.67)
    const idle = Math.min(1, Math.max(0, (performance.now() - moved - 250) / 900))
    // au repos, 30 images/s suffisent à la respiration
    if (idle === 1 && !ripples.length && ++frame % 2) return

    // suivi avec inertie
    const px = x, py = y, ox = vx, oy = vy
    x += (tx - x) * (1 - Math.pow(0.7, dt))
    y += (ty - y) * (1 - Math.pow(0.7, dt))
    vx = (x - px) / dt
    vy = (y - py) / dt
    const speed = Math.hypot(vx, vy)
    if (speed > 0.6) angle += Math.atan2(Math.sin(Math.atan2(vy, vx) - angle), Math.cos(Math.atan2(vy, vx) - angle)) * 0.35
    if (speed > 7 && vx * ox + vy * oy < 0) squash.speed += 0.09 // demi-tour : la forme se comprime
    stretch.to = Math.min(0.75, speed / 42)
    const st = stretch.step(dt), sq = squash.step(dt)

    const { kind, el, label, size } = current
    const rect = el?.isConnected ? el.getBoundingClientRect() : null
    const wraps = kind === 'button' && !!rect && rect.width < 380 && rect.height < 100
    env.to = wraps ? 1 : 0
    if (wraps) { cx = rect.left + rect.width / 2; cy = rect.top + rect.height / 2; hw = rect.width / 2 + 8; hh = rect.height / 2 + 8 }
    ctx.font = '600 11px system-ui, sans-serif'
    radius.to = kind === 'link' ? 27 : kind === 'image' ? 38 : kind === 'video' ? 40
      : kind === 'label' ? Math.max(32, ctx.measureText(label.toUpperCase()).width / 2 + 18) : kind === 'forbidden' ? 22 : 17
    beam.to = kind === 'text' ? 1 : 0
    press.to = press.to ? 1 : 0

    const t = time, w = Math.max(0, env.step(dt)), ib = Math.max(0, beam.step(dt)), down = press.step(dt), seen = show.step(dt)
    // respiration lente (≈ 5 s) et irrégulière, qui s’efface dès qu’on bouge
    const breath = (Math.sin(t * 1.25) + 0.35 * Math.sin(t * 0.53 + 1)) * idle
    const R = radius.step(dt) * (1 + breath * 0.055 - down * 0.12) * Math.max(0, seen)
    shake *= Math.pow(0.9, dt)

    ctx.clearRect(box[0], box[1], box[2] - box[0], box[3] - box[1])
    box = [1e5, 1e5, -1e5, -1e5]
    if (seen < 0.01 && !inside) return

    // légère attirance vers le lien, forte vers le bouton enveloppé
    let mx = x, my = y
    if (rect && kind === 'link' && rect.width < 260) { mx += (rect.left + rect.width / 2 - x) * 0.18; my += (rect.top + rect.height / 2 - y) * 0.35 }
    mx += (cx + (x - cx) * 0.14 - mx) * Math.min(1, w) + Math.sin(t * 46) * shake
    my += (cy + (y - cy) * 0.14 - my) * Math.min(1, w)

    const light = document.documentElement.dataset.theme === 'light'
    const main = kind === 'forbidden' ? RED : light ? '#642CE8' : LAVENDER

    // aura
    const ar = R * 2.6 + speed * 0.6
    ctx.globalAlpha = Math.max(0, Math.min(1, seen)) * (0.5 + breath * 0.1) * (1 - w * 0.6) * (1 - ib * 0.8)
    ctx.drawImage(aura, mx - ar, my - ar, ar * 2, ar * 2)
    mark(mx, my, ar + 4)
    ctx.globalAlpha = 1

    // traînée courte, seulement en mouvement rapide
    trail.pop()
    trail.unshift({ x, y })
    const fast = Math.min(1, Math.max(0, (speed - 6) / 16))
    ctx.lineCap = 'round'
    for (let i = 1; i < trail.length && fast > 0; i++) {
      ctx.strokeStyle = VIOLET
      ctx.globalAlpha = fast * (1 - i / trail.length) * 0.7
      ctx.lineWidth = 9 * (1 - i / trail.length)
      ctx.beginPath()
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y)
      ctx.lineTo(trail[i].x, trail[i].y)
      ctx.stroke()
      mark(trail[i].x, trail[i].y, 12)
    }
    if (speed > 9 && Math.random() < speed / 32) emit(x, y, -vx * 0.09, -vy * 0.09, 2.4)
    drawParticles(ctx, dt, mark)

    // anneau liquide : cercle → ellipse asymétrique → contour du bouton
    const cos = Math.cos(angle), sin = Math.sin(angle)
    ctx.beginPath()
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU
      const wob = 1 + (Math.sin(a * 3 + t * 2.1) * 0.035 + Math.sin(a * 5 - t * 1.4) * 0.02) * (0.35 + st * 3 + down)
      const local = a - angle
      let lx = Math.cos(local) * R * wob * (1 + st - sq) * (Math.cos(local) < 0 ? 1 + st * 0.55 : 1) // la queue s’étire
      let ly = Math.sin(local) * R * wob * (1 - st * 0.5 + sq)
      let X = lx * cos - ly * sin, Y = lx * sin + ly * cos
      if (w > 0.001) {
        const c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c) / hw, 6) + Math.pow(Math.abs(s) / hh, 6), -1 / 6) * wob
        X += (c * k - X) * w
        Y += (s * k - Y) * w
      }
      lx = mx + X * (1 - ib); ly = my + Y * (1 - ib)
      if (i) ctx.lineTo(lx, ly)
      else ctx.moveTo(lx, ly)
      mark(lx, ly, 8)
    }
    ctx.closePath()
    const strong = kind === 'default' ? 0 : 1
    ctx.fillStyle = kind === 'forbidden' ? RED : VIOLET
    ctx.globalAlpha = (0.07 + strong * 0.07 + down * 0.08) * (1 - ib) * (kind === 'label' ? 7 : 1)
    ctx.fill()
    ctx.strokeStyle = main
    ctx.lineWidth = 1.3 + strong * 0.6
    ctx.globalAlpha = Math.max(0, 0.75 + strong * 0.25 + breath * 0.12) * (1 - ib)
    ctx.stroke()

    // deux arcs en orbite, à des vitesses et sens différents
    const orbit = (1 - ib) * (1 - Math.min(1, w)) * Math.max(0, Math.min(1, seen))
    const arc = (r: number, from: number, length: number, color: string, dot: boolean) => {
      ctx.strokeStyle = ctx.fillStyle = color
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.ellipse(mx, my, r * (1 + st * 0.6), r * (1 - st * 0.35), angle, from - angle, from - angle + length)
      ctx.stroke()
      if (dot) { ctx.beginPath(); ctx.arc(mx + Math.cos(from) * r, my + Math.sin(from) * r, 1.8, 0, TAU); ctx.fill() }
      mark(mx, my, r * 1.8)
    }
    const spin = t * (0.35 + speed * 0.05 + strong * 0.4)
    ctx.globalAlpha = orbit * (0.55 + breath * 0.1)
    arc(R + 6, spin, 1.5, VIOLET, true)
    arc(R + 10.5, -spin * 0.6 + 2, 0.9, PINK, st > 0.1)

    // noyau lumineux et éclat interne déformable
    const core = Math.max(0, (kind === 'label' || kind === 'video' ? 0 : 4.2) * (1 + breath * 0.14 - down * 0.45) * seen * (1 - ib))
    ctx.globalAlpha = 1
    ctx.fillStyle = kind === 'forbidden' ? RED : light ? '#642CE8' : '#F6F1FF'
    ctx.beginPath()
    ctx.ellipse(x, y, core * (1 + st * 1.3), core * (1 - st * 0.45), angle, 0, TAU)
    ctx.fill()
    if (core) {
      ctx.fillStyle = PINK
      ctx.globalAlpha = 0.8 * (1 - ib)
      ctx.beginPath()
      ctx.arc(x + Math.cos(t * 0.9) * 1.5 - vx * 0.12, y + Math.sin(t * 0.9) * 1.5 - vy * 0.12, core * 0.36, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = Math.max(0, Math.min(1, seen))
    if (kind === 'video') {
      ctx.fillStyle = main
      ctx.beginPath()
      ctx.moveTo(mx - 6, my - 9)
      ctx.lineTo(mx + 10, my)
      ctx.lineTo(mx - 6, my + 9)
      ctx.fill()
    }
    if (kind === 'label') {
      ctx.fillStyle = '#fff'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label.toUpperCase(), mx, my)
    }
    if (ib > 0.02) { // barre de précision
      const h = ((size || 22) / 2) * ib
      ctx.globalAlpha = Math.min(1, ib)
      ctx.strokeStyle = light ? '#642CE8' : '#F6F1FF'
      ctx.lineWidth = 2
      ctx.beginPath()
      for (const s of [-1, 1]) { ctx.moveTo(x - 4, y + s * h); ctx.lineTo(x, y + s * (h - 2)); ctx.lineTo(x + 4, y + s * h) }
      ctx.moveTo(x, y - h + 2)
      ctx.lineTo(x, y + h - 2)
      ctx.stroke()
    }

    // ondes de clic
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i]
      r.life -= 0.03 * dt
      if (r.life <= 0) { ripples.splice(i, 1); continue }
      const size = 12 + (1 - r.life) ** 0.6 * 52
      ctx.globalAlpha = r.life * 0.8
      ctx.strokeStyle = VIOLET
      ctx.lineWidth = 2 * r.life
      ctx.beginPath()
      ctx.arc(r.x, r.y, size, 0, TAU)
      ctx.stroke()
      mark(r.x, r.y, size + 4)
    }
    ctx.globalAlpha = 1
  }

  const hide = () => { inside = false; show.to = 0 }
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return hide()
    tx = e.clientX
    ty = e.clientY
    moved = performance.now()
    if (!inside) { // retour : repositionnement immédiat, puis petite expansion élastique
      inside = true
      x = tx
      y = ty
      trail.forEach((p) => { p.x = x; p.y = y })
      show.to = 1
    }
  }
  const over = (e: PointerEvent) => {
    const next = readContext(e.target as Element | null)
    if (next.kind === 'forbidden' && current.el !== next.el) shake = 4
    current = next
  }
  const down = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    move(e)
    press.to = 1
    ripples.push({ x: e.clientX, y: e.clientY, life: 1 })
    if (current.kind === 'forbidden') shake = 5
    for (let i = 0; i < 9; i++) emit(e.clientX, e.clientY, Math.cos(i * 0.7) * 2.6, Math.sin(i * 0.7) * 2.6, 1)
  }
  const up = () => { press.to = 0 }

  resize()
  document.documentElement.classList.add('has-cursor')
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerover', over, { passive: true })
  window.addEventListener('pointerdown', down, { passive: true })
  window.addEventListener('pointerup', up, { passive: true })
  window.addEventListener('pointercancel', up)
  window.addEventListener('blur', up)
  document.documentElement.addEventListener('pointerleave', hide)
  gsap.ticker.add(tick)

  return () => {
    gsap.ticker.remove(tick)
    document.documentElement.classList.remove('has-cursor')
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerover', over)
    window.removeEventListener('pointerdown', down)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up)
    window.removeEventListener('blur', up)
    document.documentElement.removeEventListener('pointerleave', hide)
  }
}