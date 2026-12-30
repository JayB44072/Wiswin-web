import type { CSSProperties } from 'react'
import { SLOGAN } from '../config'
import { scrollToId } from '../motion/lenis'
import Button from './ui/Button'

// Une ligne par phrase du slogan
const lines = SLOGAN.split(/(?<=\.)\s+/)

// Découpe une ligne en lettres, pour les animer une à une
function Line({ text, offset, className = '' }: { text: string; offset: number; className?: string }) {
  return (
    <span className={`line ${className}`} aria-hidden="true">
      {[...text].map((c, i) => (
        <span key={i} className="ch" style={{ '--i': i + offset } as CSSProperties}>
          {c === ' ' ? '\u00A0' : c}
        </span>
      ))}
    </span>
  )
}

export default function Hero() {
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToId(id) }
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__pin">
      <div className="hero__content">
        <h1 id="hero-title" className="hero__title" aria-label={SLOGAN}>
          {lines.map((line, i) => (
            <Line
              key={line}
              text={line}
              offset={lines.slice(0, i).join('').length}
              className={i === lines.length - 1 ? 'line--accent' : ''}
            />
          ))}
        </h1>
        <p className="hero__lead">Votre intelligence est votre meilleur atout. Relevez des défis, affrontez vos adversaires et visez des récompenses.</p>
        <div className="hero__actions">
          <Button href="#philosophie" arrow onClick={go('philosophie')}>Découvrir WISWIN</Button>
          <Button href="#jeux" variant="secondary" onClick={go('jeux')}>Découvrir nos jeux</Button>
        </div>
      </div>
      <div className="hero__story">
        <p>Derrière la grille, la logique.</p>
        <p>Chaque pièce appelle une stratégie.</p>
        <p>Un univers de compétition, en préparation.</p>
      </div>
      <span className="scroll-cue" aria-hidden="true" />
      </div>
    </section>
  )
}