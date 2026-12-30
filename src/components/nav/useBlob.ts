import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../motion/gsap'
import { links } from './links'

// Une silhouette différente par rubrique
const shapes = [
  '46% 54% 50% 50% / 58% 58% 42% 42%',
  '56% 44% 42% 58% / 50% 62% 38% 50%',
  '42% 58% 56% 44% / 62% 45% 55% 38%',
  '52% 48% 40% 60% / 45% 55% 45% 55%',
  '60% 40% 50% 50% / 55% 50% 50% 45%',
]

/**
 * Forme souple placée sous l'élément `[data-id=target]`.
 * Le bord avant part vite, le bord arrière traîne : la forme s'étire puis se contracte.
 */
export function useBlob(target: string | null) {
  const listRef = useRef<HTMLUListElement | null>(null)
  const blobRef = useRef<HTMLSpanElement>(null)
  const state = useRef({ l: 0, r: 0, shown: false })

  useLayoutEffect(() => {
    const list = listRef.current
    const blob = blobRef.current
    if (!list || !blob) return
    const s = state.current
    const item = target ? list.querySelector<HTMLElement>(`[data-id="${target}"]`) : null
    if (!item) {
      s.shown = false
      gsap.to(blob, { opacity: 0, scale: 0.5, duration: 0.3, ease: 'power2.in', overwrite: 'auto' })
      return
    }
    const shape = shapes[links.findIndex((l) => l.id === target) % shapes.length]
    const draw = () => gsap.set(blob, { x: s.l, width: Math.max(12, s.r - s.l) })
    let goalL = 0
    let goalR = 0

    const place = (animate: boolean) => {
      goalL = item.offsetLeft
      goalR = goalL + item.offsetWidth
      gsap.killTweensOf(s)
      gsap.killTweensOf(blob)
      if (!animate || !s.shown || prefersReducedMotion()) {
        const appear = animate && !s.shown && !prefersReducedMotion()
        s.l = goalL; s.r = goalR; s.shown = true; draw()
        gsap.set(blob, { borderRadius: shape })
        if (appear) gsap.fromTo(blob, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)' })
        else gsap.set(blob, { opacity: 1, scale: 1 })
        return
      }
      const right = goalL > s.l
      gsap.set(blob, { opacity: 1, scaleX: 1 })
      gsap.to(s, { [right ? 'r' : 'l']: right ? goalR : goalL, duration: 0.42, ease: 'power3.out', onUpdate: draw })
      gsap.to(s, { [right ? 'l' : 'r']: right ? goalL : goalR, duration: 0.62, delay: 0.1, ease: 'back.out(1.8)', onUpdate: draw })
      gsap.timeline()
        .to(blob, { scaleY: 0.6, borderRadius: right ? '30% 70% 65% 35% / 50%' : '70% 30% 35% 65% / 50%', duration: 0.22, ease: 'power2.out' })
        .to(blob, { scaleY: 1.12, duration: 0.2, ease: 'power1.inOut' })
        .to(blob, { scaleY: 1, borderRadius: shape, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
    }

    place(true)
    // Le ResizeObserver se déclenche dès l'observation : on ne replace que si la cible a bougé
    const ro = new ResizeObserver(() => {
      const l = item.offsetLeft
      if (Math.abs(l - goalL) > 1 || Math.abs(l + item.offsetWidth - goalR) > 1) place(false)
    })
    ro.observe(list)
    return () => ro.disconnect()
  }, [target])

  return { listRef, blobRef }
}