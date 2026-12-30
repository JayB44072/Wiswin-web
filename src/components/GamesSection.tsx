import { games, STATUS_LABEL } from '../data/games'
import Reveal from './Reveal'
import SplitReveal from './SplitReveal'

export default function GamesSection() {
  return (
    <section id="jeux" className="section" aria-labelledby="games-title">
      <Reveal as="p" className="eyebrow">Expériences de jeu</Reveal>
      <SplitReveal id="games-title" className="display" text="Un catalogue qui évolue." />
      <p className="note">Les jeux présentés ici sont à différents stades d’étude. Le catalogue n’est pas définitif.</p>
      <ul className="games">
        {games.map((g, i) => (
          <li key={g.id}>
            <Reveal delay={i * 90} className="game">
              <span className="game__cat">{g.category}</span>
              <span className="game__name">{g.name}</span>
              <span className="game__desc">{g.description}</span>
              <span className={`badge badge--${g.status}`}>{STATUS_LABEL[g.status]}</span>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}