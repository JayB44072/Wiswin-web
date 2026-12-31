import * as THREE from 'three'
import { readToken } from '../utils/tokens'

// Tunnel attaché à la caméra : faire défiler, c’est avancer dedans.
export function createDepth(scene: THREE.Scene, camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement, small: boolean) {
  const COUNT = small ? 110 : 320, RINGS = 9, LENGTH = 90
  const box = new THREE.BoxGeometry(1, 1, 1)
  const torus = new THREE.TorusGeometry(10, 0.07, 6, 6) // portiques hexagonaux
  const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.32 })
  const cubes = new THREE.InstancedMesh(box, mat, COUNT)
  const rings = new THREE.InstancedMesh(torus, mat, RINGS)
  const palette = ['--violet-600', '--violet-500', '--violet-600', '--red-500', '--lavender-300', '--gold-500']
    .map((name) => new THREE.Color(readToken(name)))
  for (let k = 0; k < COUNT; k++) cubes.setColorAt(k, palette[k % 11 === 0 ? 5 : k % 5])
  for (let k = 0; k < RINGS; k++) rings.setColorAt(k, palette[k % 3 === 2 ? 3 : 1])
  cubes.frustumCulled = rings.frustumCulled = false
  const tunnel = new THREE.Group()
  tunnel.add(cubes, rings)
  camera.add(tunnel)
  scene.add(camera)
  const o = new THREE.Object3D()
  let last = 0, speed = 0
  // profondeur en boucle : de LENGTH (au loin) à 0 (derrière nous)
  const depth = (start: number, travel: number) => (((start - travel) % LENGTH) + LENGTH) % LENGTH

  return {
    update(p: number, t: number) {
      speed += (Math.min(0.35, Math.abs(p - last) * 60) - speed) * 0.08
      last = p
      const travel = p * 520 + t * 2.5
      // le tunnel n’apparaît qu’après le Hero, pour laisser le logo respirer
      const show = Math.min(1, Math.max(0, (p - 0.02) * 14))
      tunnel.visible = show > 0
      for (let k = 0; k < COUNT; k++) {
        const z = depth((k * 37.7) % LENGTH, travel), a = k * 2.39996 + p * 4, r = 6 + ((k * 7) % 11)
        const size = (0.12 + (k % 4) * 0.09) * Math.min(1, (LENGTH - z) / 20) * show
        o.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.65, -z)
        o.rotation.set(t * 0.4 + k, t * 0.3, 0)
        o.scale.set(size, size, size)
        if (speed > 0.05) { // traînées de vitesse
          o.rotation.set(0, 0, 0)
          o.scale.z = size * (1 + speed * 22)
        }
        o.updateMatrix()
        cubes.setMatrixAt(k, o.matrix)
      }
      for (let k = 0; k < RINGS; k++) {
        const z = depth((k * LENGTH) / RINGS, travel * 0.6)
        o.position.set(0, 0, -z - 4)
        o.rotation.set(0, 0, k * 0.5 + p * 6 + t * 0.05)
        o.scale.setScalar(Math.min(1, (LENGTH - z) / 25) * Math.min(1, z / 6) * show)
        o.updateMatrix()
        rings.setMatrixAt(k, o.matrix)
      }
      cubes.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true
      camera.fov += speed * 12 // l’image s’étire quand on accélère

      // l’illustration de fond zoome et glisse aussi (pensée pour une image jusqu’à 16:9)
      const zoom = 1.12 + p * 0.3 + Math.sin(p * Math.PI * 6) ** 2 * 0.3 + speed * 0.12
      canvas.style.backgroundSize = `max(${zoom * 100}vw, ${zoom * 178}vh) auto`
      canvas.style.backgroundPosition = `${50 + Math.sin(p * 9) * 30}% ${30 + p * 45}%`
    },
    dispose() {
      camera.remove(tunnel)
      ;[box, torus, mat, cubes, rings].forEach((x) => x.dispose())
      canvas.style.backgroundSize = canvas.style.backgroundPosition = ''
    },
  }
}