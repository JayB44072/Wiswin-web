import { useLayoutEffect, useRef, type MouseEvent, type RefObject } from 'react'
import { gsap, prefersReducedMotion } from '../../motion/gsap'
import { links } from './links'

interface Props {
  open: boolean
  active: string
  panelRef: RefObject<HTMLDivElement | null>
  onSelect: (id: string) => (e: MouseEvent) => void
}

const R = 28 // rayon des coins
const SEED = 2 * R + 8 // taille de la goutte de départ

/** Panneau flottant : une goutte naît sous le hamburger, s'élargit, puis s'allonge. */
export default function MobileMenu({ open, active, panelRef, onSelect }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const p = useRef({ w: 0, h: 0, b: 0 }) // largeur 0→1, hauteur 0→1, courbure du bas en px
  const tl = useRef<gsap.core.Timeline | null>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const panel = panelRef.current
    if (!root || !panel) return
    const s = p.current
    if (!open && s.h === 0 && s.w === 0) return
    const items = panel.querySelectorAll('.wn-menu__text')
    tl.current?.kill()

    const draw = () => {
      const W = panel.offsetWidth
      const H = panel.offsetHeight
      const left = Math.max(0, (W - SEED) * (1 - s.w))
      const bottom = SEED + (H - SEED) * s.h
      const b = Math.max(-18, Math.min(18, s.b))
      const y = Math.max(2 * R, bottom - Math.abs(b))
      const mid = (left + W) / 2
      panel.style.clipPath = `path('M${left + R} 0H${W - R}Q${W} 0 ${W} ${R}V${y - R}Q${W} ${y} ${W - R} ${y}Q${mid} ${y + 2 * b} ${left + R} ${y}Q${left} ${y} ${left} ${y - R}V${R}Q${left} 0 ${left + R} 0Z')`
    }

    if (prefersReducedMotion()) {
      s.w = s.h = open ? 1 : 0
      panel.style.clipPath = 'none'
      gsap.set(items, { clearProps: 'all' })
      root.style.visibility = open ? 'visible' : 'hidden'
      return
    }

    const t = gsap.timeline({ onUpdate: draw })
    if (open) {
      root.style.visibility = 'visible'
      draw()
      t.fromTo(root, { y: -14, scale: 0.9 }, { y: 0, scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.65)' }, 0.05)
        .to(s, { w: 1, duration: 0.42, ease: 'power3.out' }, 0.05)
        .to(s, { h: 1, duration: 0.55, ease: 'power3.inOut' }, 0.14)
        .to(s, { b: 18, duration: 0.3, ease: 'sine.out' }, 0.14)
        .to(s, { b: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' }, 0.55)
        .fromTo(items, { yPercent: 120, x: -18, skewY: 7 }, { yPercent: 0, x: 0, skewY: 0, duration: 0.55, stagger: 0.065, ease: 'back.out(1.5)' }, 0.26)
        .eventCallback('onComplete', () => { panel.style.clipPath = 'none' })
    } else {
      draw()
      t.to(items, { yPercent: -120, x: 12, duration: 0.22, stagger: { each: 0.03, from: 'end' }, ease: 'power2.in' }, 0)
        .to(s, { b: -16, duration: 0.2, ease: 'sine.out' }, 0.1)
        .to(s, { h: 0, duration: 0.42, ease: 'power3.inOut' }, 0.16)
        .to(s, { b: 0, duration: 0.25 }, 0.42)
        .to(s, { w: 0, duration: 0.3, ease: 'power3.in' }, 0.38)
        .to(root, { y: -14, scale: 0.9, duration: 0.3, ease: 'power2.in' }, 0.38)
        .set(root, { visibility: 'hidden' })
    }
    tl.current = t
  }, [open, panelRef])

  return (
    <div ref={rootRef} className="wn-menu" inert={!open}>
      <div id="wn-menu" ref={panelRef} className="wn-menu__panel" data-lenis-prevent>
        <nav aria-label="Menu mobile">
          <ul>
            {links.map((l) => (
              <li key={l.id} className="wn-menu__row">
                <a href={`#${l.id}`} className="wn-menu__link" aria-current={active === l.id ? 'location' : undefined} onClick={onSelect(l.id)}>
                  <span className="wn-menu__text">{l.label}</span>
                </a>
              </li>
            ))}
            <li className="wn-menu__row">
              <a href="#jeux" className="wn-menu__link wn-menu__cta" onClick={onSelect('jeux')}>
                <span className="wn-menu__text">Rejoindre la communauté</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  )
}