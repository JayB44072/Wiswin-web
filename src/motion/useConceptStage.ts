import { useLayoutEffect, useState, type RefObject } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'
import { elasticPosition } from './elastic'
import { arcPose } from './arc'
import { conceptSignal } from '../scene/conceptSignal'

/** Fait voyager les concepts en profondeur, sur un arc, selon le défilement vertical. */
export function useConceptStage(root: RefObject<HTMLElement | null>, count: number) {
  const [active, setActive] = useState(-1) // -1 : la section est encore loin, rien à charger

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const panels = Array.from(el.querySelectorAll<HTMLElement>('.cp'))

    let reached = false // aucune image n’est demandée avant que la section approche
    // La section approche : on autorise le chargement des premières images
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      reached = true
      setActive((a) => Math.max(a, 0))
    }, { rootMargin: '0px 0px -8% 0px' })
    near.observe(el)

    // Mouvement réduit : les concepts sont empilés, chacun charge à son approche
    if (prefersReducedMotion()) {
      const each = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActive(panels.indexOf(e.target as HTMLElement)) })
      }, { rootMargin: '30% 0px' })
      panels.forEach((p) => each.observe(p))
      return () => { near.disconnect(); each.disconnect() }
    }

    const frames = panels.map((p) => Array.from(p.querySelectorAll<HTMLElement>('.frame')))
    const entry = { p: 0 } // arrivée de la section : reconstitue les images du premier concept

    // Transmet à chaque cadre son avancement ; le second a un léger retard
    const assemble = (i: number, amount: number) => {
      frames[i].forEach((frame, n) => {
        const p = Math.min(1, Math.max(0, n ? (amount - 0.18) / 0.82 : amount / 0.86))
        const value = p.toFixed(3)
        if (frame.dataset.p === value) return
        frame.dataset.p = value
        frame.dispatchEvent(new Event('assemble'))
      })
    }

    const state = { raw: 0 }
    const draw = (raw: number) => {
      const { position } = elasticPosition(raw, count) // dépassement et retour élastiques
      const width = window.innerWidth, height = window.innerHeight
      const small = width < 861

      panels.forEach((panel, i) => {
        const d = i - position
        const gone = d > 1.4 || d < -0.75
        panel.style.visibility = gone ? 'hidden' : 'visible'
        if (gone) return
        const pose = arcPose(d, width, height, small)
        panel.style.transform =
          `translate3d(${pose.x}px,${pose.y}px,${pose.z}px) rotateY(${pose.rotateY}deg) rotateZ(${pose.rotateZ}deg)`
        panel.style.opacity = pose.opacity.toFixed(3)
        // flou par paliers : évite de recalculer le filtre à chaque pixel de scroll
        const blur = Math.round(pose.blur * 2) / 2
        panel.style.filter = blur ? `blur(${blur}px)` : 'none'
        panel.style.zIndex = String(100 - Math.round(d * 10))
        panel.style.setProperty('--d', d.toFixed(3))
        // deux textes ne doivent pas se disputer la lecture : seul le plus proche est net
        panel.style.setProperty('--txt', (d < 0 ? Math.max(0, 1 + d * 2.5) : Math.max(0.08, 1 - d * 1.5)).toFixed(3))
        // arrivée : les carrés se rassemblent ; départ (d < 0) : la photo se décompose
        const clamp = (v: number) => Math.min(1, Math.max(0, v))
        assemble(i, i === 0 && d > -0.001 ? entry.p : d >= 0 ? clamp((0.9 - d) / 0.85) : clamp(1 + d / 0.68))
      })
      conceptSignal.step = position
      conceptSignal.travel = state.raw // scroll brut : la caméra ne s’arrête pas
      if (reached) setActive(Math.round(Math.min(count - 1, Math.max(0, position))))
    }

        const ctx = gsap.context(() => {
      gsap.to(state, {
        raw: count - 1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
        onUpdate: () => draw(state.raw),
      })
      gsap.to(entry, {
        p: 1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 85%', end: 'top top', scrub: 0.4 },
        onUpdate: () => draw(state.raw),
      })
      ScrollTrigger.create({
        trigger: el, start: 'top 60%', end: 'bottom 40%',
        onToggle: (self) => { conceptSignal.presence = self.isActive ? 1 : 0 },
      })
    }, el)
    draw(0)

    const onResize = () => draw(state.raw)
    window.addEventListener('resize', onResize)
    return () => {
      near.disconnect()
      window.removeEventListener('resize', onResize)
      ctx.revert()
      conceptSignal.presence = 0
      conceptSignal.step = 0
    }
  }, [root, count])

  return active
}