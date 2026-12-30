import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion/gsap'
import { conceptSignal } from '../scene/conceptSignal'
import Reveal from './Reveal'
import SplitReveal from './SplitReveal'
import ConceptArt from './ConceptArt'

type SeqId = 'jouer' | 'affronter' | 'gagner'
interface Sequence {
  id: SeqId
  num: string
  title: string
  text: string
  alt: string
}

const SEQUENCES: Sequence[] = [
  { id: 'jouer', num: '01', title: 'Jouer', text: 'Des jeux qui stimulent votre logique, votre réflexion et votre stratégie.', alt: 'Une personne concentrée devant un jeu de logique' },
  { id: 'affronter', num: '02', title: 'Affronter', text: 'Défiez d’autres joueurs et mesurez vos capacités.', alt: 'Deux personnes s’affrontent dans un jeu de stratégie' },
  { id: 'gagner', num: '03', title: 'Gagner', text: 'Progressez avec vos XP et visez des récompenses.', alt: 'Une personne célèbre une réussite entourée de récompenses' },
]

const smooth = (x: number) => x * x * (3 - 2 * x)

export default function Concept() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = prefersReducedMotion()

    const ctx = gsap.context(() => {
      // Présence de la section (0 à 1) : la scène 3D peut s’en servir pour s’atténuer.
      ScrollTrigger.create({
        trigger: el, start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => {
          const p = self.progress
          conceptSignal.presence = smooth(Math.min(1, p / 0.14, (1 - p) / 0.14))
        },
        onLeave: () => { conceptSignal.presence = 0; conceptSignal.step = 0 },
        onLeaveBack: () => { conceptSignal.presence = 0; conceptSignal.step = 0 },
      })

      gsap.utils.toArray<HTMLElement>(el.querySelectorAll('.seq')).forEach((seq, i) => {
        // Séquence en cours : change la teinte des formes organiques (transition CSS douce).
        ScrollTrigger.create({
          trigger: seq, start: 'top 55%', end: 'bottom 55%',
          onToggle: (self) => { if (self.isActive) { el.dataset.seq = String(i + 1); conceptSignal.step = i + 1 } },
        })
        if (reduce) return

        const play = { trigger: seq, start: 'top 72%', toggleActions: 'play none none reverse' }
        const art = seq.querySelector('.seq__art')
        const blob = seq.querySelector('.seq__blob')
        if (blob) gsap.from(blob, { scale: 0.55, opacity: 0, rotate: -20, duration: 1.4, ease: 'power3.out', scrollTrigger: play })
        if (art) {
          gsap.from(art, { y: 70, opacity: 0, scale: 0.94, duration: 1.2, ease: 'power3.out', delay: 0.1, scrollTrigger: play })
          // Légère dérive pendant le défilement : l’illustration flotte par rapport au texte.
          gsap.fromTo(art, { yPercent: 4 }, {
            yPercent: -4, ease: 'none',
            scrollTrigger: { trigger: seq, start: 'top bottom', end: 'bottom top', scrub: true },
          })
        }
      })
    }, el)

    return () => {
      ctx.revert()
      conceptSignal.presence = 0
      conceptSignal.step = 0
    }
  }, [])

  return (
    <section ref={root} id="concept" className="concept" data-seq="1" aria-labelledby="concept-title">
      <div className="concept__bg" aria-hidden="true" />
      <header className="concept__head">
        <Reveal as="p" className="eyebrow">Le concept</Reveal>
        <h2 id="concept-title" className="sr-only">Jouer, affronter, gagner</h2>
      </header>

      {SEQUENCES.map((s) => (
        <article key={s.id} className={`seq seq--${s.id}`}>
          <div className="seq__stage">
            <i className="seq__blob" aria-hidden="true" />
            <div className="seq__art">
              <ConceptArt id={s.id} alt={s.alt} label={s.title} />
              {s.id === 'gagner' && (
                <span className="sparks" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
              )}
            </div>
          </div>
          <div className="seq__copy">
            <span className="seq__num">{s.num}</span>
            <SplitReveal as="h3" className="seq__title" text={s.title} />
            <Reveal as="p" delay={150} className="seq__text">{s.text}</Reveal>
          </div>
        </article>
      ))}

      <p className="concept__note">
        Concept en construction : les fonctionnalités, mises et récompenses ne seront présentées comme
        disponibles qu’une fois autorisées et déployées.
      </p>
    </section>
  )
}