import { useCallback, useEffect, useRef, useState } from 'react'
import { scrollToId } from '../../motion/lenis'
import { links } from './links'

const LINE = 0.45 // ligne de lecture : 45 % de la hauteur de l'écran

/** Rubrique visible (IntersectionObserver) et navigation au clic, sans clignotement. */
export function useActiveSection() {
  const [active, setActive] = useState('top')
  const [scrolled, setScrolled] = useState(false)
  const locked = useRef(false) // vrai pendant un défilement lancé par un clic
  const atEnd = useRef(false)
  const timer = useRef(0)

  const read = useCallback(() => {
    if (locked.current) return
    let current = 'top'
    for (const { id } of links) {
      const el = id === 'top' ? null : document.getElementById(id)
      if (el && el.getBoundingClientRect().top <= window.innerHeight * LINE) current = id
    }
    setActive(atEnd.current ? links[links.length - 1].id : current)
  }, [])

  const unlock = useCallback(() => {
    window.clearTimeout(timer.current)
    if (!locked.current) return
    locked.current = false
    read()
  }, [read])

  useEffect(() => {
    const sections = links
      .map((l) => (l.id === 'top' ? null : document.getElementById(l.id)))
      .filter((el): el is HTMLElement => el !== null)

    const spy = new IntersectionObserver(read, { rootMargin: `0px 0px -${(1 - LINE) * 100}% 0px`, threshold: 0 })
    sections.forEach((el) => spy.observe(el))

    // La dernière rubrique est trop courte pour atteindre la ligne : on la détecte quand elle est entière
    const last = document.getElementById(links[links.length - 1].id)
    const end = new IntersectionObserver(
      (entries) => { atEnd.current = entries[entries.length - 1].intersectionRatio >= 0.9; read() },
      { threshold: [0, 0.9] },
    )
    if (last) end.observe(last)

    // Repère invisible en haut de page : la barre se compacte quand il sort de l'écran
    const sentinel = document.createElement('div')
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:40px;pointer-events:none'
    document.body.prepend(sentinel)
    const top = new IntersectionObserver((entries) => { setScrolled(!entries[entries.length - 1].isIntersecting); read() })
    top.observe(sentinel)

    const userInput = ['wheel', 'touchstart'] as const
    userInput.forEach((e) => window.addEventListener(e, unlock, { passive: true }))
    return () => {
      spy.disconnect()
      end.disconnect()
      top.disconnect()
      sentinel.remove()
      userInput.forEach((e) => window.removeEventListener(e, unlock))
    }
  }, [read, unlock])

  const goTo = useCallback((id: string) => {
    window.clearTimeout(timer.current)
    locked.current = true
    setActive(id)
    scrollToId(id, unlock)
    timer.current = window.setTimeout(unlock, 1800) // filet de sécurité
  }, [unlock])

  return { active, scrolled, goTo }
}