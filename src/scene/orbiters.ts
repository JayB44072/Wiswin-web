import * as THREE from 'three'

// Petits cubes indépendants qui gravitent autour de la structure principale.
export function createOrbiters(scene: THREE.Scene, small: boolean) {
  const COUNT = small ? 16 : 38
  const geometry = new THREE.BoxGeometry(1, 1, 1)
  const material = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.15 })
  const mesh = new THREE.InstancedMesh(geometry, material, COUNT)
  mesh.frustumCulled = false
  scene.add(mesh)
  const o = new THREE.Object3D()

  return {
    paint(colors: THREE.Color[]) {
      for (let k = 0; k < COUNT; k++) mesh.setColorAt(k, colors[k % colors.length])
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    },
    update(stage: number, t: number) {
      const presence = 1 - Math.min(0.45, stage * 0.45)
      for (let k = 0; k < COUNT; k++) {
        // chacun a sa vitesse, son rayon et sa phase : jamais synchrones
        const speed = 0.05 + (k % 7) * 0.014
        const a = k * 2.39996 + t * speed * (k % 2 ? 1 : -1)
        const r = 7 + (k % 5) * 0.75 + Math.sin(t * 0.4 + k) * 0.35
        const y = Math.sin(a * 2 + k) * 2.2 + Math.sin(t * (0.5 + (k % 3) * 0.2) + k * 1.7) * 0.5 + ((k % 9) - 4) * 0.7
        o.position.set(Math.cos(a) * r, y, Math.sin(a) * r * 0.55)
        o.rotation.set(t * speed * 4 + k, t * speed * 3, k)
        const s = (0.14 + (k % 4) * 0.09) * presence
        o.scale.set(s, s * (1 + Math.max(0, Math.sin(t * 1.1 + k)) * 0.6), s)
        o.updateMatrix()
        mesh.setMatrixAt(k, o.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    },
    dispose() {
      scene.remove(mesh)
      ;[geometry, material, mesh].forEach((x) => x.dispose())
    },
  }
}