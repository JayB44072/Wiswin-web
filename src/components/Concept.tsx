import { useRef, type CSSProperties } from 'react'
import { CONCEPTS } from '../data/concepts'
import { useConceptStage } from '../motion/useConceptStage'
import { useRipple } from '../motion/useRipple'
import ConceptImage from './concept/ConceptImage'
import { SHAPES } from '../data/shapes'

export default function Concept() {
  const root = useRef<HTMLElement>(null)
  const active = useConceptStage(root, CONCEPTS.length)
  useRipple(root)

  return (
    // La hauteur de la section donne la « distance » de scroll ; son contenu reste collé à l’écran
    <section ref={root} id="concept" className="concept" style={{ '--count': CONCEPTS.length } as CSSProperties} aria-labelledby="concept-title">
      <h2 id="concept-title" className="sr-only">L’univers WISWIN</h2>
      <div className="concept__view">
        {CONCEPTS.map((c, i) => {
          const [Small, Big] = SHAPES[c.id]
          // on charge le concept actif, le précédent et le suivant : jamais les 16 images d’un coup
          const load = active >= 0 && Math.abs(i - active) <= 1
          return (
            <article key={c.id} className={`cp cp--${c.layout}`}>
              <div className="cp__art">
                {c.images.map((image, n) => (
                  <div key={image.src} className={`frame frame--${n + 1}`}>
                    <ConceptImage {...image} load={load} />
                  </div>
                ))}
                <span className="cp__chip cp__chip--1" aria-hidden="true"><Small /></span>
                <span className="cp__chip cp__chip--2" aria-hidden="true"><Big /></span>
                <span className="cp__bits" aria-hidden="true"><i /><i /><i /><i /></span>
              </div>
              <div className="cp__copy">
                <h3 className="cp__title">{c.title}</h3>
                <p className="cp__text">{c.text}</p>
              </div>
            </article>
          )
        })}
      </div>
      <p className="concept__note">
        Concept en construction : les fonctionnalités, mises et récompenses ne seront présentées comme
        disponibles qu’une fois autorisées et déployées.
      </p>
    </section>
  )
}