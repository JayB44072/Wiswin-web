import * as THREE from 'three'

const POINTS = 140

// Signature sinusoïdale : horizontale, diagonale, double onde croisée et cercles concentriques.
export function createWaves(scene: THREE.Scene, small: boolean) {
  const make = () => {
    const geometry = new THREE.BufferGeometry()
    const position = new THREE.BufferAttribute(new Float32Array(POINTS * 3), 3)
    position.setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute('position', position)
    const material = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false })
    const line = new THREE.Line(geometry, material)
    line.frustumCulled = false
    scene.add(line)
    return { geometry, material, line, position }
  }
  const paths = Array.from({ length: 6 }, make) // horizontale, diagonale, double (2 × 2)
  const rings = Array.from({ length: small ? 2 : 3 }, make)

  return {
    paint(violet: THREE.Color, gold: THREE.Color, red: THREE.Color, lavender: THREE.Color) {
      ;[lavender, gold, violet, violet, red, lavender].forEach((c, k) => paths[k].material.color.copy(c))
      rings.forEach((r) => r.material.color.copy(violet))
    },
    update(stage: number, t: number) {
      paths.forEach(({ material, position }, k) => {
        const lane = [-5.6, 0, 4.6, 4.6, -3.4, -3.4][k]
        const slope = [0, 0.34, -0.16, -0.16, 0.2, 0.2][k]
        const shift = k === 3 || k === 5 ? Math.PI : 0 // le second brin croise le premier
        for (let p = 0; p < POINTS; p++) {
          const u = p / (POINTS - 1), x = (u - 0.5) * 44
          const envelope = Math.sin(u * Math.PI)
          const phase = u * Math.PI * (5 + (k % 3)) - t * (0.55 + k * 0.07) + shift + stage * 2.4
          const y = lane * (1 - Math.min(1, stage) * 0.15) + x * slope + Math.sin(phase) * (0.55 + 0.35 * Math.sin(stage * 1.7 + k)) * envelope
          position.setXYZ(p, x, y, -4 - (k % 2) * 1.5 + Math.cos(phase) * 0.8 * envelope)
        }
        position.needsUpdate = true
        material.opacity = 0.42 - Math.min(0.18, stage * 0.18)
      })
      rings.forEach(({ material, position }, k) => {
        const life = (t * 0.11 + k / rings.length) % 1 // l’onde part du centre et s’éteint
        const radius = 4 + life * 9
        for (let p = 0; p < POINTS; p++) {
          const a = (p / (POINTS - 1)) * Math.PI * 2
          const r = radius + Math.sin(a * 12 + t) * 0.18
          position.setXYZ(p, Math.cos(a) * r, Math.sin(a) * r, -2.5)
        }
        position.needsUpdate = true
        material.opacity = Math.sin(life * Math.PI) * 0.4 * Math.max(0, 1 - stage * 2)
      })
    },
    dispose() {
      ;[...paths, ...rings].forEach(({ geometry, material, line }) => {
        scene.remove(line)
        geometry.dispose()
        material.dispose()
      })
    },
  }
}