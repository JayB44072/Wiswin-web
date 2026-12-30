import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { readToken } from '../utils/tokens'
import { LOGO_SRC } from '../config'
import { FORMATIONS, STOPS } from '../scene/formations'
import { placeCamera } from '../scene/camera'
import { createDepth } from '../scene/depth'
import { conceptSignal } from '../scene/conceptSignal'

function createRenderer(canvas: HTMLCanvasElement) {
  try {
    return new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
}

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
    const n = small ? 9 : width < 1100 ? 12 : 15
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2))
    canvas.dataset.env = ''

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    const sun = new THREE.DirectionalLight(0xffffff, 2)
    sun.position.set(5, 10, 6)
    const red = new THREE.PointLight(0xd7263d, 130, 32)
    red.position.set(10, 2, -2)
    const violet = new THREE.PointLight(0x8655f5, 80, 30)
    violet.position.set(-9, 4, 4)
    scene.add(new THREE.AmbientLight(0xffffff, 0.75), sun, red, violet)
    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.25 })
    const mesh = new THREE.InstancedMesh(geometry, material, n * n)
    mesh.frustumCulled = false
    scene.add(mesh)
    const depth = createDepth(scene, camera, canvas, small)

    const tex = new THREE.TextureLoader().load(LOGO_SRC)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.offset.set(0.03125, 0.03125)
    tex.repeat.set(0.9375, 0.9375)
    const c = 0.233
    const shape = new THREE.Shape()
    shape.moveTo(c, 0).lineTo(1 - c, 0).quadraticCurveTo(1, 0, 1, c).lineTo(1, 1 - c).quadraticCurveTo(1, 1, 1 - c, 1)
      .lineTo(c, 1).quadraticCurveTo(0, 1, 0, 1 - c).lineTo(0, c).quadraticCurveTo(0, 0, c, 0)
    const logoGeo = new THREE.ShapeGeometry(shape).translate(-0.5, -0.5, 0)
    const logoMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, toneMapped: false })
    const logos = new Map([0.2, 0.36, 0.55, 0.71, 0.87].map((v) => {
      const plane = new THREE.Mesh(logoGeo, logoMat)
      plane.matrixAutoUpdate = false
      scene.add(plane)
      return [Math.floor(n * n * v) + 3, plane] as const
    }))
    const onTop = new THREE.Matrix4().makeTranslation(0, 0.506, 0)
      .multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(0.86, 0.86, 1))

    const base = new THREE.Color(), accent = new THREE.Color(), gold = new THREE.Color()
    const crimson = new THREE.Color(0xd7263d), color = new THREE.Color()
    const lavender = new THREE.Color(0xc8b5ff)
    let opacity = 1
    const applyTheme = () => {
      base.set(readToken('--scene-tile'))
      accent.set(readToken('--scene-accent'))
      gold.set(readToken('--scene-gold'))
      opacity = Number(readToken('--scene-opacity')) || 1
    }
    applyTheme()

    const dummy = new THREE.Object3D()
    const A: number[] = [], B: number[] = []
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2(9, 9), smooth = new THREE.Vector2(9, 9)
    let strength = 0, target = 0, progress = 0, max = 1, raf = 0
    const ease = (v: number) => {
      const x = Math.min(1, Math.max(0, v))
      return x * x * (3 - 2 * x)
    }

    const render = (t: number) => {
      const goal = reduce ? 0 : Math.min(1, window.scrollY / max)
      progress += (goal - progress) * 0.07
      let s = 0
      while (s < STOPS.length - 2 && progress > STOPS[s + 1][0]) s++
      const [from, a] = STOPS[s], [to, b] = STOPS[s + 1]
      const f = Math.min(1, Math.max(0, (progress - from) / (to - from)))
      const u = Math.min(1, Math.max(0, (progress - 0.12) / 0.2))
      const hero = 1 - ease(progress / 0.12)
      placeCamera(camera, progress, reduce ? 0 : t, smooth, small)
      depth.update(progress, reduce ? 0 : t)
      const w = window.innerWidth, h = window.innerHeight
      camera.setViewOffset(w, h, small ? 0 : -w * 0.18 * hero, small ? -h * 0.1 * hero : 0, w, h)
      camera.updateMatrixWorld()
      canvas.style.opacity = String(opacity * (0.72 + 0.28 * hero) * (1 - 0.55 * conceptSignal.presence))
      smooth.lerp(ndc, 0.08)
      strength += (target - strength) * 0.05
      raycaster.setFromCamera(smooth, camera)

      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const k = i * n + j
        FORMATIONS[a](A, i, j, n, t, u)
        FORMATIONS[b](B, i, j, n, t, u)
        // chaque cube part avec son propre décalage, en vague depuis le centre
        const delay = (Math.hypot(i - n / 2, j - n / 2) / n) * 0.4
        const q = a === b ? 0 : ease((f - delay) / (1 - delay))
        const v = (c: number) => A[c] + (B[c] - A[c]) * q
        const arc = Math.sin(q * Math.PI)
        dummy.position.set(v(0) + arc * Math.sin(k) * 1.2, v(1) + arc * 1.8, v(2) + arc * Math.cos(k) * 1.2)
        const d = raycaster.ray.distanceToPoint(dummy.position)
        const push = Math.exp(-d * d * 0.45) * strength
        dummy.position.y += push * 0.9
        dummy.rotation.set(v(5) + push * 0.4, v(6) + arc * Math.sin(k * 3), v(7) - push * 0.3)
        dummy.scale.set(v(3), v(4), v(3))
        dummy.updateMatrix()
        mesh.setMatrixAt(k, dummy.matrix)
        logos.get(k)?.matrix.multiplyMatrices(dummy.matrix, onTop)
        if (k % 29 === 7) color.copy(gold)
        else {
          color.copy(base).lerp(accent, Math.min(1, 0.15 + push + Math.max(0, dummy.position.y) * 0.14))
          color.lerp(crimson, ease((dummy.position.x - 2) / 7) * 0.6)
          color.lerp(lavender, conceptSignal.presence * 0.35)
        }
        mesh.setColorAt(k, color)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      renderer.render(scene, camera)
    }
    const loop = (ms: number) => {
      render(ms / 1000)
      raf = requestAnimationFrame(loop)
    }
    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false)
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      if (reduce) render(0)
    }
    const onLeave = () => { target = 0 }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
      if (strength < 0.01) smooth.copy(ndc)
      target = 1
    }
    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduce) raf = requestAnimationFrame(loop)
    }
    resize()
    const bodyObserver = new ResizeObserver(resize)
    bodyObserver.observe(document.body)
    const themeObserver = new MutationObserver(() => { applyTheme(); if (reduce) render(0) })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    if (!reduce) {
      window.addEventListener('pointermove', onPointer, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      bodyObserver.disconnect()
      themeObserver.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      delete canvas.dataset.env
      depth.dispose()
      ;[geometry, logoGeo, material, logoMat, tex, mesh, renderer].forEach((x) => x.dispose())
    }
  }, [])

  return <canvas ref={canvasRef} className="scene" aria-hidden="true" />
}