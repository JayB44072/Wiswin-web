import { useEffect, useRef } from 'react'
import { gsap, hasFinePointer, prefersReducedMotion } from '../motion/gsap'

export default function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const followRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const dot = dotRef.current
    const follow = followRef.current
    const label = labelRef.current
    if (!root || !dot || !follow || !label || !hasFinePointer() || prefersReducedMotion()) return

    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' })
    const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' })
    const fx = gsap.quickTo(follow, 'x', { duration: 0.45, ease: 'power3' })
    const fy = gsap.quickTo(follow, 'y', { duration: 0.45, ease: 'power3' })

    const onMove = (e: PointerEvent) => {
      root.classList.add('is-visible')
      dx(e.clientX); dy(e.clientY); fx(e.clientX); fy(e.clientY)
    }
    const onOver = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest('a, button, [data-cursor]')
      root.classList.toggle('is-active', Boolean(target))
      label.textContent = target?.getAttribute('data-cursor') ?? ''
    }
    const onDown = () => root.classList.add('is-down')
    const onUp = () => root.classList.remove('is-down')
    const onLeave = () => root.classList.remove('is-visible')

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div ref={rootRef} className="cursor" aria-hidden="true">
      <div ref={followRef} className="cursor__follow">
        <div className="cursor__shape"><i className="cursor__ring" /></div>
        <span ref={labelRef} className="cursor__label" />
      </div>
      <div ref={dotRef} className="cursor__dot" />
    </div>
  )
}