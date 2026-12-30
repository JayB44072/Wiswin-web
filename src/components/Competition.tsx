import Reveal from './Reveal'
import Parallax from './Parallax'

const words = ['Se dépasser', 'Maîtriser', 'Progresser']

export default function Competition() {
  return (
    <section id="competition" className="section competition" aria-labelledby="comp-title">
      <Reveal as="p" className="eyebrow">Compétition</Reveal>
      <h2 id="comp-title" className="sr-only">Se dépasser, maîtriser, progresser</h2>
      <ul className="comp__list">
        {words.map((w, i) => (
          <li key={w}>
            <Parallax axis="x" speed={i % 2 === 0 ? 140 : -140}>
              <div className="comp__word" data-cursor="Défi"><span>{w}</span></div>
            </Parallax>
          </li>
        ))}
      </ul>
      <Reveal as="p" delay={200} className="lead">
        Chaque défi est une occasion de mesurer son raisonnement, de corriger ses erreurs
        et de progresser. La compétition fait grandir.
      </Reveal>
    </section>
  )
}