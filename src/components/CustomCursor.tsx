import { useEffect, useRef } from 'react'
import { hasFinePointer, prefersReducedMotion } from '../motion/gsap'
import { startCursor } from './cursor/engine'

export default function CustomCursor() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    // écrans tactiles ou mouvement réduit : on garde le curseur du système
    if (!ref.current || !hasFinePointer() || prefersReducedMotion()) return
    return startCursor(ref.current)
  }, [])

  return <canvas ref={ref} className="cursor" aria-hidden="true" />
}