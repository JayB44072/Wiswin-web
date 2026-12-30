import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import { gsap, prefersReducedMotion } from '../motion/gsap'

interface RevealProps {
  children: ReactNode
  as?: ElementType
  delay?: number
  className?: string
  variant?: 'up' | 'left' | 'fade'
}

export default function Reveal({ children, as: Tag = 'div', delay = 0, className = '', variant = 'up' }: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from(el, {
        opacity: 0,
        y: variant === 'up' ? 48 : 0,
        x: variant === 'left' ? -48 : 0,
        duration: 1,
        delay: delay / 1000,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [delay, variant])

  return <Tag ref={ref} className={className}>{children}</Tag>
}