import { lazy, Suspense } from 'react'
import ThemeProvider from './theme/ThemeProvider'
import SmoothScroll from './motion/SmoothScroll'
import CustomCursor from './components/CustomCursor'
import Nav from './components/Nav'
import Hero from './components/Hero'
import GamesSection from './components/GamesSection'
import Competition from './components/Competition'
import Values from './components/Values'
import FinalCta from './components/FinalCta'
import Footer from './components/Footer'
import Concept from './components/Concept'

// La 3D est chargée à part : le texte s’affiche sans attendre Three.js.
const Scene3D = lazy(() => import('./components/Scene3D'))

export default function App() {
  return (
    <ThemeProvider>
      <SmoothScroll />
      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>
      <CustomCursor />
      <Nav />
      <main id="top">
        <Hero />
        <Concept  />
        <GamesSection />
        <Competition />
        <Values />
        <FinalCta />
      </main>
      <Footer />
    </ThemeProvider>
  )
}