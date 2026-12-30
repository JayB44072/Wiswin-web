import { Fragment, useLayoutEffect, useRef, type ElementType } from 'react'
import { gsap, prefersReducedMotion } from '../motion/gsap'

interface SplitRevealProps {
  text: string
  as?: ElementType
  id?: string
  className?: string
}

export default function SplitReveal({ text, as: Tag = 'h2', id, className = '' }: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.w-in', {
        yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.06,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [text])

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>
          <span className="w-mask" aria-hidden="true">
            <span className="w-in">{word}</span>
          </span>{' '}
        </Fragment>
      ))}
    </Tag>
  )
}