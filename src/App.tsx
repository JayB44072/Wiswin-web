import { lazy, Suspense } from 'react'
import { useAfterFirstPaint } from './motion/useAfterFirstPaint'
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
import WaveDivider from './components/WaveDivider'

// La 3D est chargée à part : le texte s’affiche sans attendre Three.js.
const Scene3D = lazy(() => import('./components/Scene3D'))

export default function App() {
  // LCP : la 3D ne démarre qu’une fois le texte affiché
  const painted = useAfterFirstPaint()

  return (
    <ThemeProvider>
      <SmoothScroll />
      {painted && (
        <Suspense fallback={null}>
          <Scene3D />
        </Suspense>
      )}
      <CustomCursor />
      <Nav />
      <main id="top">
        <Hero />
        <Concept />
        <WaveDivider kind="crossed" />
        <GamesSection />
        <WaveDivider kind="diagonal" />
        <Competition />
        <WaveDivider kind="double" />
        <Values />
        <FinalCta />
      </main>
      <Footer />
    </ThemeProvider>
  )
}