import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap, prefersReducedMotion } from '../motion/gsap'

interface ParallaxProps {
  children: ReactNode
  speed?: number
  axis?: 'x' | 'y'
  className?: string
}

export default function Parallax({ children, speed = -80, axis = 'y', className = '' }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { [axis]: -speed / 2 }, {
        [axis]: speed / 2, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [speed, axis])

  return <div ref={ref} className={className}>{children}</div>
}