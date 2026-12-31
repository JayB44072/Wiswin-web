import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../motion/gsap'

export type WaveKind = 'double' | 'crossed' | 'diagonal'

const SETTINGS: Record<WaveKind, { phases: number[]; freq: number; slope: number }> = {
  double: { phases: [0, 0.7], freq: 3, slope: 0 },
  crossed: { phases: [0, Math.PI], freq: 4, slope: 0 },
  diagonal: { phases: [0, 0.5, 1], freq: 2.5, slope: 70 },
}

function path(phase: number, freq: number, slope: number) {
  let d = ''
  for (let s = 0; s <= 90; s++) {
    const u = s / 90
    const y = 60 + (u - 0.5) * slope + Math.sin(u * Math.PI * 2 * freq + phase) * 30 * Math.sin(u * Math.PI)
    d += `${s ? 'L' : 'M'}${(u * 1200).toFixed(0)} ${y.toFixed(1)}`
  }
  return d
}

/** Transition entre sections : l’onde n’avance que lorsqu’on défile. */
export default function WaveDivider({ kind }: { kind: WaveKind }) {
  const ref = useRef<SVGSVGElement>(null)
  const { phases, freq, slope } = SETTINGS[kind]

  useLayoutEffect(() => {
    const svg = ref.current
    if (!svg || prefersReducedMotion()) return
    const lines = svg.querySelectorAll('path')
    const ctx = gsap.context(() => {
      gsap.to({}, {
        scrollTrigger: {
          trigger: svg, start: 'top bottom', end: 'bottom top', scrub: true,
          onUpdate: ({ progress }) => lines.forEach((l, i) => l.setAttribute('d', path(phases[i] + progress * 7, freq, slope))),
        },
      })
    }, svg)
    return () => ctx.revert()
  }, [phases, freq, slope])

  return (
    <svg ref={ref} className={`wave wave--${kind}`} viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
      {phases.map((p) => <path key={p} d={path(p, freq, slope)} />)}
    </svg>
  )
}