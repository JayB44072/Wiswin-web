import Reveal from './Reveal'
import SplitReveal from './SplitReveal'

const values = [
  { title: 'Clarté', text: 'Des règles lisibles, comprises en quelques minutes.' },
  { title: 'Profondeur', text: 'Des choix qui demandent de vraies stratégies.' },
  { title: 'Équité', text: 'Une compétition où le raisonnement fait la différence.' },
  { title: 'Progression', text: 'Chaque partie apprend quelque chose au joueur.' },
]

export default function Values() {
  return (
    <section id="valeurs" className="section" aria-labelledby="values-title">
      <Reveal as="p" className="eyebrow">Valeurs</Reveal>
      <SplitReveal id="values-title" className="display" text="Ce qui nous guide." />
      <ul className="values">
        {values.map((v, i) => (
          <li key={v.title}>
            <Reveal delay={i * 100} className="value">
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}