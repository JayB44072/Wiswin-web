import { useEffect, type RefObject } from 'react'
import { prefersReducedMotion } from './gsap'

const REACH = 460 // rayon d’influence (px)
const SPEED = 0.36 // vitesse de l’onde (px par ms)

/** Goutte d’eau : près d’une forme, des cercles partent du curseur et les formes réagissent à leur passage. */
export function useRipple(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const view = root.current?.querySelector<HTMLElement>('.concept__view')
    if (!view || prefersReducedMotion()) return
    let last = 0

    const drop = (e: PointerEvent) => {
      const now = performance.now()
      if (now - last < 900) return
      const shapes = Array.from(view.querySelectorAll<HTMLElement>('.cp__chip, .cp__bits i'))
        .filter((s) => getComputedStyle(s.closest('.cp')!).visibility !== 'hidden')
        .map((s) => {
          const r = s.getBoundingClientRect()
          const dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY
          return { s, dx, dy, d: Math.hypot(dx, dy) }
        })
      if (e.type === 'pointermove' && !shapes.some((x) => x.d < 90)) return
      last = now

      const box = view.getBoundingClientRect()
      for (let k = 0; k < 3; k++) {
        const ring = document.createElement('span')
        ring.className = 'ripple'
        ring.style.left = `${e.clientX - box.left}px`
        ring.style.top = `${e.clientY - box.top}px`
        ring.style.animationDelay = `${k * 240}ms`
        ring.onanimationend = () => ring.remove()
        view.appendChild(ring)
      }
      shapes.forEach(({ s, dx, dy, d }) => {
        if (d > REACH) return
        const force = (1 - d / REACH) * 34, ux = dx / (d || 1), uy = dy / (d || 1)
        const at = (k: number) => `translate(${ux * force * k}px, ${uy * force * k}px) rotate(${force * k * 0.8}deg)`
        // s’ajoute au flottement ; le retard dépend de la distance : l’onde se propage
        s.animate([{ transform: at(0) }, { transform: at(1) }, { transform: at(-0.3) }, { transform: at(0.1) }, { transform: at(0) }],
          { duration: 2200, delay: d / SPEED, easing: 'ease-in-out', composite: 'add' })
      })
    }

    view.addEventListener('pointermove', drop, { passive: true })
    view.addEventListener('pointerdown', drop, { passive: true })
    return () => {
      view.removeEventListener('pointermove', drop)
      view.removeEventListener('pointerdown', drop)
    }
  }, [root])
}