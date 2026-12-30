import Reveal from './Reveal'
import SplitReveal from './SplitReveal'
import Button from './ui/Button'
import { scrollToId } from '../motion/lenis'

export default function FinalCta() {
  return (
    <section className="section final" aria-labelledby="final-title">
      <SplitReveal id="final-title" className="display final__title" text="Prêt à réfléchir autrement ?" />
      <Reveal delay={150}>
        <Button href="#jeux" size="lg" arrow onClick={(e) => { e.preventDefault(); scrollToId('jeux') }}>
          Découvrir les expériences
        </Button>
      </Reveal>
    </section>
  )
}