import type Lenis from 'lenis'

let instance: Lenis | null = null
export const setLenis = (l: Lenis | null) => { instance = l }
export const getLenis = () => instance

export function scrollToId(id: string, onDone?: () => void) {
  const el = id === 'top' ? document.body : document.getElementById(id)
  if (!el) return onDone?.()
  if (instance) {
    instance.scrollTo(id === 'top' ? 0 : el, { offset: id === 'top' ? 0 : -72, duration: 1.3, force: true, onComplete: onDone })
    return
  }
  // Sans Lenis (mouvement réduit) : défilement natif, immédiat
  if (id === 'top') window.scrollTo(0, 0)
  else el.scrollIntoView()
  onDone?.()
}