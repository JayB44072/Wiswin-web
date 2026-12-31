import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { readToken } from '../utils/tokens'
import { LOGO_SRC } from '../config'
import { FORMATIONS } from '../scene/formations'
import { placeCamera } from '../scene/camera'
import { createDepth } from '../scene/depth'
import { createBackdrop } from '../scene/backdrop'
import { createDescent } from '../scene/descent'
import { createOrbiters } from '../scene/orbiters'
import { createWaves } from '../scene/waves'
import { emptyLogo, loadLogo } from '../scene/logoColors'
import { morph } from '../scene/morph'
import { measureStages, stageAt } from '../scene/timeline'
import { conceptSignal } from '../scene/conceptSignal'

function createRenderer(canvas: HTMLCanvasElement) {
  try {
    return new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x) }
// Présence de la scène selon l’étape : forte sur l’accueil, discrète sous les textes
const PRESENCE = [1, 0.6, 0.45, 0.65, 0.45, 0.6]

export default function Scene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const renderer = createRenderer(canvas)
    if (!renderer) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const width = window.innerWidth
    const small = width < 720
    const weak = (navigator.hardwareConcurrency || 8) <= 4
    // nombre de cubes par côté : plus il y en a, plus le logo est net
    const n = small || weak ? 22 : width < 1100 ? 26 : 30
    let ratio = Math.min(window.devicePixelRatio, small ? 1.5 : 2)
    renderer.setPixelRatio(ratio)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    const ambient = new THREE.AmbientLight(0xffffff, 1.25)
    const sun = new THREE.DirectionalLight(0xffffff, 1.6)
    sun.position.set(-6, 8, 9)
    const red = new THREE.PointLight(0xffffff, 0, 34)
    red.position.set(11, -3, 3)
    const violet = new THREE.PointLight(0xffffff, 0, 30)
    violet.position.set(-10, 4, 4)
    scene.add(ambient, sun, red, violet)

    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 })
    const mesh = new THREE.InstancedMesh(geometry, material, n * n)
    mesh.frustumCulled = false
    scene.add(mesh)
    const depth = createDepth(scene, camera, canvas, small)
    // Décor architectural en relief, dans la même scène
    const backdrop = createBackdrop(renderer, camera, '/assets/wiswin/hero/hero-environment-2048.webp', small, () => { if (reduce) render(0) })
    const orbiters = createOrbiters(scene, small)
    const waves = createWaves(scene, small)
    const descent = createDescent(camera, small)
    let down = 0, travel = 0, surge = 0
    const logo = emptyLogo(n)

    const tile = new THREE.Color(), accent = new THREE.Color(), gold = new THREE.Color()
    const crimson = new THREE.Color(), lavender = new THREE.Color()
    const color = new THREE.Color(), themed = new THREE.Color(), mark = new THREE.Color()
    let opacity = 1
    const applyTheme = () => {
      tile.set(readToken('--scene-tile'))
      accent.set(readToken('--scene-accent'))
      gold.set(readToken('--scene-gold'))
      crimson.set(readToken('--red-500'))
      lavender.set(readToken('--lavender-300'))
      opacity = Number(readToken('--scene-opacity')) || 1
      red.color.copy(crimson)
      violet.color.copy(accent)
      orbiters.paint([accent, lavender, accent, gold, tile])
      waves.paint(accent, gold, crimson, lavender)
      backdrop.paint()
    }
    applyTheme()

    // Couleur d’un cube dans une formation donnée (le cube garde son identité)
    const tint = (out: THREE.Color, stage: number, k: number, i: number, x: number, y: number) => {
      mark.setRGB(logo.rgb[k * 3], logo.rgb[k * 3 + 1], logo.rgb[k * 3 + 2], THREE.SRGBColorSpace)
      if (stage === 0) return out.copy(mark)
      if (stage === 1) return out.copy(accent).lerp(lavender, clamp((y + 5) / 11)).lerp(mark, 0.2)
      if (stage === 2) return out.copy(k % 31 === 7 ? gold : y > -2.6 ? accent : tile)
      if (stage === 3) return out.copy(i < n / 2 ? accent : crimson).lerp(gold, clamp(1 - Math.abs(x) / 2.5))
      if (stage === 4) return out.copy(Math.floor((i / n) * 4) % 2 ? lavender : accent)
      return out.copy(mark).lerp(accent, 0.35)
    }

    const dummy = new THREE.Object3D()
    const A = new Array<number>(9).fill(0), B = new Array<number>(9).fill(0), C = new Array<number>(9).fill(0)
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2(9, 9), pointer = new THREE.Vector2(9, 9)
    let strength = 0, target = 0, stage = 0, raf = 0, keys = measureStages()
    let last = 0, slow = 0

    const render = (t: number) => {
      const goal = stageAt(keys, window.scrollY)
      stage = reduce ? goal : stage + (goal - stage) * 0.08
      const a = Math.min(FORMATIONS.length - 2, Math.floor(stage))
      const f = stage - a
      const hero = 1 - ease(stage)
      const progress = stage / 5

      pointer.lerp(ndc, 0.08)
      strength += (target - strength) * 0.05
      placeCamera(camera, stage, t, pointer)
      depth.update(progress, t)
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      down += ((reduce ? 0 : window.scrollY / max) - down) * 0.07
      travel += (conceptSignal.travel - travel) * 0.07
      surge += (conceptSignal.presence - surge) * 0.03
      descent.update(down)
      // le décor avance avec la page ET avec chacun des huit concepts (conceptSignal.step : 0 à 7)
      backdrop.update(Math.min(stage, 1) + (travel / 7) * 3 + Math.max(0, stage - 1), reduce ? 0 : t, down)
      orbiters.update(stage, t)
      waves.update(stage, t)
      const w = window.innerWidth, h = window.innerHeight
      // Accueil : logo à droite sur grand écran, sous le texte sur mobile
      const narrow = w < 860
      camera.setViewOffset(w, h, narrow ? 0 : -w * 0.235 * hero, narrow ? -h * 0.25 * hero : 0, w, h)
      camera.updateMatrixWorld()

      const s0 = Math.floor(stage), base = PRESENCE[s0] + (PRESENCE[Math.min(5, s0 + 1)] - PRESENCE[s0]) * (stage - s0)
      canvas.style.opacity = String(base * (hero + (1 - hero) * opacity) )
      // les lumières colorées ne teintent pas le logo
      red.intensity = 110 * (1 - hero) + 8
      violet.intensity = 70 * (1 - hero) + 8

      raycaster.setFromCamera(pointer, camera)
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const k = i * n + j
        FORMATIONS[a](A, i, j, n, t, logo)
        FORMATIONS[a + 1](B, i, j, n, t, logo)
        const energy = morph(C, A, B, f, i, j, n)
        // vague qui traverse la structure : la phase dépend de la place de chaque cube
        const amp = reduce ? 0 : (1 - hero) * 0.25 + surge * 0.75
        const phase = C[0] * 0.55 + C[2] * 0.4 + C[1] * 0.2 - travel * 7 - t * 0.45
        const swell = Math.sin(phase)
        C[1] += swell * amp * 1.5
        C[2] += Math.cos(phase) * amp * 0.7
        C[4] *= 1 + Math.max(0, swell) * amp * 0.9
        dummy.position.set(C[0], C[1], C[2])
        // onde locale autour du pointeur
        const d = raycaster.ray.distanceToPoint(dummy.position)
        const push = Math.exp(-d * d * 0.55) * strength
        const ripple = push * (0.8 + 0.35 * Math.sin(d * 5 - t * 6))
        dummy.position.z += ripple * 1.1
        dummy.rotation.set(C[6] + ripple * 0.25, C[7], C[8] - ripple * 0.15)
        dummy.scale.set(C[3], C[4], C[5])
        dummy.updateMatrix()
        mesh.setMatrixAt(k, dummy.matrix)

        tint(color, a, k, i, C[0], C[1])
        if (f > 0) color.lerp(tint(themed, a + 1, k, i, C[0], C[1]), ease(f * 1.4 - 0.2))
        color.lerp(lavender, Math.min(0.45, energy * 0.3 + push * 0.35))
        mesh.setColorAt(k, color)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      renderer.render(scene, camera)
    }

    const loop = (ms: number) => {
      // appareil lent : on baisse la résolution une fois, sans toucher à la composition
      if (last && ms - last > 34) slow++
      else if (slow > 0) slow--
      last = ms
      if (slow > 45 && ratio > 1) { ratio = 1; renderer.setPixelRatio(1); resize(); slow = 0 }
      render(ms / 1000)
      raf = requestAnimationFrame(loop)
    }
    function resize() {
      renderer!.setSize(window.innerWidth, window.innerHeight, false)
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      keys = measureStages()
      if (reduce) render(0)
    }
    const onLeave = () => { target = 0 }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
      if (strength < 0.01) pointer.copy(ndc)
      target = 1
    }
    const onVisibility = () => {
      cancelAnimationFrame(raf)
      last = 0
      if (!document.hidden && !reduce) raf = requestAnimationFrame(loop)
    }
    const onReducedScroll = () => render(0)
    resize()
    loadLogo(LOGO_SRC, n, logo, () => { if (reduce) render(0) })
    const bodyObserver = new ResizeObserver(resize)
    bodyObserver.observe(document.body)
    const themeObserver = new MutationObserver(() => { applyTheme(); if (reduce) render(0) })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    if (reduce) window.addEventListener('scroll', onReducedScroll, { passive: true })
    else {
      window.addEventListener('pointermove', onPointer, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      bodyObserver.disconnect()
      themeObserver.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onReducedScroll)
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      backdrop.dispose()
      descent.dispose()
      depth.dispose()
      orbiters.dispose()
      waves.dispose()
      ;[geometry, material, mesh, renderer].forEach((x) => x.dispose())
    }
  }, [])

  return <canvas ref={canvasRef} className="scene" aria-hidden="true" />
}