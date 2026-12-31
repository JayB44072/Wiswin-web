import * as THREE from 'three'

// Architecture qui remonte devant la caméra au fil du scroll : on a l’impression de descendre.
export function createDescent(camera: THREE.PerspectiveCamera, small: boolean) {
  const PILLARS = small ? 14 : 30, ARCHES = 6, SPAN = 70
  const box = new THREE.BoxGeometry(1, 1, 1)
  const arch = new THREE.TorusGeometry(15, 0.22, 6, 40, Math.PI)
  const material = new THREE.MeshBasicMaterial({ color: 0x8655f5, transparent: true, opacity: 0.28, depthWrite: false })
  const pillars = new THREE.InstancedMesh(box, material, PILLARS * 2) // fût + chapiteau
  const arches = new THREE.InstancedMesh(arch, material, ARCHES)
  pillars.frustumCulled = arches.frustumCulled = false
  camera.add(pillars, arches)
  const o = new THREE.Object3D()
  const loop = (v: number) => (((v % SPAN) + SPAN) % SPAN) - SPAN / 2

  return {
    /** down : 0 en haut de page, 1 en bas */
    update(down: number) {
      for (let k = 0; k < PILLARS; k++) {
        const side = k % 2 ? 1 : -1, z = -24 - (k % 5) * 6
        const x = side * (12 + (k % 3) * 4.5) * (small ? 0.55 : 1)
        const y = loop(k * 9.7 + down * 260 * (1 - (k % 5) * 0.1)) // plus c’est loin, plus c’est lent
        const height = 6 + (k % 4) * 2.5
        o.rotation.set(0, k, 0)
        o.position.set(x, y, z)
        o.scale.set(0.8, height, 0.8)
        o.updateMatrix()
        pillars.setMatrixAt(k * 2, o.matrix)
        o.position.y = y + height / 2
        o.scale.set(2.2, 0.4, 2.2)
        o.updateMatrix()
        pillars.setMatrixAt(k * 2 + 1, o.matrix)
      }
      for (let k = 0; k < ARCHES; k++) {
        o.position.set(Math.sin(k * 2 + down * 7) * 3, loop((k * SPAN) / ARCHES + down * 200) - 6, -38)
        o.rotation.set(0.25, Math.sin(k + down * 5) * 0.3, 0)
        o.scale.setScalar(1)
        o.updateMatrix()
        arches.setMatrixAt(k, o.matrix)
      }
      pillars.instanceMatrix.needsUpdate = arches.instanceMatrix.needsUpdate = true
    },
    dispose() {
      camera.remove(pillars, arches)
      ;[box, arch, material, pillars, arches].forEach((x) => x.dispose())
    },
  }
}