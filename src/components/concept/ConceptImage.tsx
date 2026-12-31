import { useCallback, useEffect, useRef, useState } from 'react'
import type { ConceptImageData } from '../../data/concepts'
import { drawMosaic } from '../../motion/mosaic'

interface Props extends ConceptImageData {
  load: boolean // true seulement quand le concept approche de l’écran
}

type State = 'loading' | 'ready' | 'error'
const MARGIN = 0.3 // place laissée aux carrés autour du cadre (voir .frame__mosaic)

// Visuel provisoire tant que la photo n’existe pas : l’animation reste visible
function placeholder(seed: string) {
  const c = document.createElement('canvas')
  c.width = 800
  c.height = 1000
  const g = c.getContext('2d')!
  let h = [...seed].reduce((a, x) => a + x.charCodeAt(0), 0)
  const rnd = () => (h = (h * 9301 + 49297) % 233280) / 233280
  const colors = ['#642CE8', '#8655F5', '#C8B5FF', '#FEB800', '#D7263D']
  const sky = g.createLinearGradient(0, 0, 800, 1000)
  sky.addColorStop(0, '#171128')
  sky.addColorStop(1, colors[h % 2])
  g.fillStyle = sky
  g.fillRect(0, 0, 800, 1000)
  for (let i = 0; i < 14; i++) { // arches et colonnes
    const w = 60 + rnd() * 150, x = rnd() * 800 - w / 2, y = 250 + rnd() * 600
    g.fillStyle = colors[Math.floor(rnd() * colors.length)]
    g.globalAlpha = 0.55 + rnd() * 0.45
    g.beginPath()
    g.arc(x + w / 2, y, w / 2, Math.PI, 0)
    g.lineTo(x + w, 1000)
    g.lineTo(x, 1000)
    g.fill()
  }
  return c.toDataURL('image/jpeg', 0.85)
}

/** Squelette, puis photo reconstituée par petits carrés. Sans fichier, le squelette reste. */
export default function ConceptImage({ src, alt, load }: Props) {
  const [state, setState] = useState<State>('loading')
  const [fallback, setFallback] = useState<string>()
  const [wanted, setWanted] = useState(load)
  if (load && !wanted) setWanted(true)

  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const image = useRef<HTMLImageElement>(null)

  // La progression (0 à 1) est écrite sur le cadre par useConceptStage
  const paint = useCallback(() => {
    const el = box.current, c = canvas.current, img = image.current
    const frame = el?.closest<HTMLElement>('.frame')
    if (!el || !c || !frame || !img?.complete || !img.naturalWidth) return // jamais avant le chargement
    const p = Number(frame.dataset.p ?? 1)
    const building = p < 0.995
    el.classList.toggle('is-building', building)
    frame.classList.toggle('is-building', building)
    if (building) drawMosaic(c, img, p, MARGIN)
    else c.width = 0 // libère la mémoire du canvas
  }, [])

  useEffect(() => {
    const frame = box.current?.closest('.frame')
    if (!frame || state !== 'ready') return
    paint()
    frame.addEventListener('assemble', paint)
    return () => frame.removeEventListener('assemble', paint)
  }, [state, paint])

  return (
    <div ref={box} className={`frame__box is-${state}`} role="img" aria-label={alt}>
      <div className="frame__inner">
        {state !== 'ready' && <span className="frame__skeleton" aria-hidden="true" />}
        {state === 'error' && import.meta.env.DEV && <code className="frame__path">public{src}</code>}
        {wanted && state !== 'error' && (
          <img ref={image} className="frame__img" src={fallback ?? src} alt="" width={800} height={1000} decoding="async" loading="eager"
            onLoad={() => setState('ready')} onError={() => (fallback ? setState('error') : setFallback(placeholder(src)))} />
        )}
      </div>
      <canvas ref={canvas} className="frame__mosaic" aria-hidden="true" />
    </div>
  )
}