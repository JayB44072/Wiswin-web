import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { LOGO_SRC } from '../config'
import { gsap, prefersReducedMotion } from '../motion/gsap'
import ThemeToggle from './ui/ThemeToggle'
import MobileMenu from './nav/MobileMenu'
import { links } from './nav/links'
import { useActiveSection } from './nav/useActiveSection'
import { useBlob } from './nav/useBlob'

// Légère attirance vers le pointeur (souris uniquement)
const pull = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--px', `${((e.clientX - r.left) / r.width - 0.5) * 8}px`)
  e.currentTarget.style.setProperty('--py', `${((e.clientY - r.top) / r.height - 0.5) * 6}px`)
}
const release = (e: PointerEvent<HTMLElement>) => {
  e.currentTarget.style.removeProperty('--px')
  e.currentTarget.style.removeProperty('--py')
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState<string | null>(null)
  const { active, scrolled, goTo } = useActiveSection()
  const current = useBlob(active)
  const ghost = useBlob(hover)
  const headerRef = useRef<HTMLElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const byKeyboard = useRef(false)

  // Entrée en scène
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.timeline()
        .from('.wn-shell', { y: -48, scaleX: 0.7, opacity: 0, duration: 0.9, ease: 'elastic.out(1, 0.75)', clearProps: 'transform,opacity' })
        .from('.wn-logo', { scale: 0, rotate: -90, duration: 0.8, ease: 'back.out(1.7)', clearProps: 'transform' }, 0.2)
        .from('.wn-item, .wn-actions > *', { y: -22, rotate: -6, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 0.3)
    }, headerRef)
    return () => ctx.revert()
  }, [])

  // Menu ouvert : Échap, clic extérieur, focus sorti, passage en grand écran. La page reste utilisable.
  useEffect(() => {
    if (!open) return
    const inside = (n: EventTarget | null) =>
      n instanceof Node && (panelRef.current?.contains(n) || burgerRef.current?.contains(n))
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      burgerRef.current?.focus()
    }
    const onOutside = (e: Event) => { if (!inside(e.target)) setOpen(false) }
    const desktop = window.matchMedia('(min-width: 1001px)')
    const onDesktop = () => { if (desktop.matches) setOpen(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onOutside)
    window.addEventListener('focusin', onOutside)
    desktop.addEventListener('change', onDesktop)
    if (byKeyboard.current) {
      requestAnimationFrame(() => panelRef.current?.querySelector('a')?.focus({ preventScroll: true }))
    }
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onOutside)
      window.removeEventListener('focusin', onOutside)
      desktop.removeEventListener('change', onDesktop)
    }
  }, [open])

  const select = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    if (open) {
      setOpen(false)
      burgerRef.current?.focus({ preventScroll: true })
    }
    history.replaceState(null, '', `#${id}`)
    goTo(id)
  }

  const cls = ['wn', scrolled && 'wn--scrolled', open && 'wn--open'].filter(Boolean).join(' ')

  return (
    <>
      <header ref={headerRef} className={cls}>
        <div className="wn-shell">
          <a className="wn-logo" href="#top" aria-label="WISWIN, retour à l’accueil" onClick={select('top')}>
            <img src={LOGO_SRC} alt="" width={44} height={44} />
          </a>

          <nav aria-label="Navigation principale" className="wn-links" onPointerLeave={() => setHover(null)}>
            <span ref={ghost.blobRef} className="wn-blob wn-blob--ghost" aria-hidden="true" />
            <span ref={current.blobRef} className="wn-blob" aria-hidden="true" />
            <ul ref={(el) => { current.listRef.current = el; ghost.listRef.current = el }}>
              {links.map((l) => (
                <li key={l.id} className="wn-item" data-id={l.id}>
                  <a
                    href={`#${l.id}`}
                    aria-current={active === l.id ? 'location' : undefined}
                    onClick={select(l.id)}
                    onPointerEnter={() => setHover(l.id)}
                    onPointerMove={pull}
                    onPointerLeave={release}
                    onFocus={() => setHover(l.id)}
                    onBlur={() => setHover(null)}
                  >
                    <span className="wn-roll">
                      <span data-text={l.label}>{l.label}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="wn-actions">
            <ThemeToggle />
            <a className="wn-cta" href="#jeux" onClick={select('jeux')} onPointerMove={pull} onPointerLeave={release}>
              <span>Rejoindre la communauté</span>
            </a>
            <button
              ref={burgerRef}
              type="button"
              className="wn-burger"
              aria-expanded={open}
              aria-controls="wn-menu"
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
              onClick={(e) => {
                byKeyboard.current = e.detail === 0
                setOpen((o) => !o)
              }}
            >
              <span /><span />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={open} active={active} panelRef={panelRef} onSelect={select} />
    </>
  )
}