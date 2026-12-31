import { useLayoutEffect, useRef, type MouseEvent, type RefObject } from 'react'
import { gsap, prefersReducedMotion } from '../../motion/gsap'
import { links } from './links'

interface Props {
  open: boolean
  active: string
  panelRef: RefObject<HTMLDivElement | null>
  onSelect: (id: string) => (e: MouseEvent) => void
}

const PAD = 14 // marge dans laquelle la matière peut déborder pendant le rebond
const DROP = 22 // demi-largeur de la goutte de départ
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Menu flottant liquide : chaque bord a son propre rythme, d’où l’étirement asymétrique. */
export default function MobileMenu({ open, active, panelRef, onSelect }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  // l, r : bords ; d1, d2 : coins bas droit et gauche ; bb, lb : ventres ; m : hamburger → croix
  const shape = useRef({ l: 0, r: 0, d1: 0, d2: 0, bb: 0, lb: 0, m: 0 })

  useLayoutEffect(() => {
    const root = rootRef.current, panel = panelRef.current
    const burger = document.querySelector<HTMLElement>('.wn-burger')
    if (!root || !panel || !burger) return
    const s = shape.current
    if (!open && s.m === 0) return
    const rows = panel.querySelectorAll<HTMLElement>('.wn-menu__row')

    const draw = () => {
      burger.style.setProperty('--m', s.m.toFixed(3))
      const W = panel.offsetWidth, H = panel.offsetHeight
      const b = burger.getBoundingClientRect()
      const ox = Math.min(W - PAD - DROP, b.left + b.width / 2 - root.getBoundingClientRect().left) // sous le bouton
      const L = mix(ox - DROP, PAD, s.l), R = mix(ox + DROP, W - PAD, s.r), T = 4
      const right = mix(T + DROP * 2, H - PAD, s.d1), left = mix(T + DROP * 2, H - PAD, s.d2)
      const limit = Math.max(0, Math.min((R - L) / 2, (Math.min(left, right) - T) / 2))
      const [tl, tr, br, bl] = [34, 16, 36, 18].map((v) => Math.min(v, limit)) // coins « feuille » WISWIN
      panel.style.clipPath = `path('M${L + tl} ${T}H${R - tr}Q${R} ${T} ${R} ${T + tr}V${right - br}Q${R} ${right} ${R - br} ${right}`
        + `Q${(L + R) / 2} ${(left + right) / 2 + s.bb} ${L + bl} ${left}Q${L} ${left} ${L} ${left - bl}`
        + `Q${L - s.lb} ${(T + left) / 2} ${L} ${T + tl}Q${L} ${T} ${L + tl} ${T}Z')`
    }

    if (prefersReducedMotion()) {
      const v = open ? 1 : 0
      Object.assign(s, { l: v, r: v, d1: v, d2: v, bb: 0, lb: 0, m: v })
      draw()
      gsap.set(rows, { clearProps: 'all' })
      root.style.visibility = open ? 'visible' : 'hidden'
      return
    }

    // Aucune valeur de départ imposée (sauf depuis l’état fermé) : un clic rapide repart d’où l’on est.
    const t = gsap.timeline({ onUpdate: draw })
    if (open) {
      if (s.m === 0) gsap.set(rows, { opacity: 0, x: 34, y: -16, z: -90, rotationX: -55, rotation: 5, transformPerspective: 600 })
      root.style.visibility = 'visible'
      draw()
      t.to(s, { m: 1, duration: 0.55, ease: 'back.out(1.6)' }, 0)
        .to(s, { r: 1, duration: 0.5, ease: 'back.out(1.4)' }, 0)
        .to(s, { l: 1, duration: 0.75, ease: 'back.out(1.7)' }, 0.06) // la gauche s’étire
        .to(s, { d1: 1, duration: 0.7, ease: 'power3.inOut' }, 0.08)
        .to(s, { d2: 1, duration: 0.95, ease: 'back.out(2)' }, 0.16) // puis le coin gauche suit
        .to(s, { bb: 26, lb: 16, duration: 0.34, ease: 'sine.out' }, 0.08)
        .to(s, { bb: 0, lb: 0, duration: 0.95, ease: 'elastic.out(1, 0.35)' }, 0.48)
        .to(rows, { opacity: 1, x: 0, y: 0, z: 0, rotationX: 0, rotation: 0, duration: 0.75, stagger: 0.055, ease: 'back.out(1.5)' }, 0.22)
    } else {
      draw()
      t.to(rows, { opacity: 0, x: 24, y: -20, z: -70, rotationX: 35, duration: 0.26, stagger: { each: 0.025, from: 'end' }, ease: 'power2.in' }, 0)
        .to(s, { bb: -22, lb: -14, duration: 0.26, ease: 'sine.inOut' }, 0.06) // la matière se creuse
        .to(s, { d2: 0, duration: 0.46, ease: 'power3.inOut' }, 0.1)
        .to(s, { d1: 0, duration: 0.46, ease: 'power3.inOut' }, 0.18)
        .to(s, { l: 0, duration: 0.42, ease: 'power3.inOut' }, 0.24)
        .to(s, { r: 0, duration: 0.34, ease: 'power3.in' }, 0.34)
        .to(s, { bb: 0, lb: 0, duration: 0.3 }, 0.38)
        .to(s, { m: 0, duration: 0.55, ease: 'power3.inOut' }, 0.14)
        .set(root, { visibility: 'hidden' })
    }
    window.addEventListener('resize', draw)
    return () => {
      t.kill()
      window.removeEventListener('resize', draw)
    }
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