import * as THREE from 'three'
import { readToken } from '../utils/tokens'

// Le décor devient un relief 3D (les zones claires avancent), accroché à la caméra.
// On peut alors se déplacer « dedans » : parallaxe et perspective réelles, avec une seule image.

const DISTANCE = 42
// Trajet de la caméra : [gauche/droite, haut/bas, avance, lacet, tangage]
const PATH = [
  [0, 0, 0, 0, 0],
  [-4, 1, 3, 0.14, -0.03],
  [3.5, -1.5, 8, -0.1, 0.05],
  [5, 1.5, 2, -0.2, -0.02],
  [-2, 2.5, 10, 0.05, -0.12],
  [-5, -1, 5, 0.2, 0.04],
  [1, -2.5, 11, -0.04, 0.14],
  [4, 1, 3, -0.16, -0.05],
  [0, 2, -2, 0, -0.04],
]

const vertexShader = /* glsl */ `
  uniform sampler2D map;
  uniform float relief;
  uniform vec2 crop;
  uniform vec2 offset;
  varying vec2 vUv;
  float lum(vec2 p) { return dot(texture2D(map, p).rgb, vec3(0.299, 0.587, 0.114)); }
  void main() {
    vUv = (uv - 0.5) * crop + 0.5 + offset;
    // moyenne de cinq points : le relief reste doux, sans étirements
    float h = (lum(vUv) + lum(vUv + vec2(0.02, 0.0)) + lum(vUv - vec2(0.02, 0.0))
             + lum(vUv + vec2(0.0, 0.03)) + lum(vUv - vec2(0.0, 0.03))) / 5.0;
    vec3 p = position;
    p.z += h * relief;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 shade;
  uniform vec3 light;
  uniform float photo;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(map, vUv).rgb;
    // bichromie aux couleurs du thème, mélangée à la photo d’origine
    vec3 duo = mix(shade, light, smoothstep(0.05, 0.85, dot(c, vec3(0.299, 0.587, 0.114))));
    gl_FragColor = vec4(mix(duo, c, photo), 1.0);
  }
`

export function createBackdrop(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, url: string, small: boolean, onReady: () => void) {
  const uniforms = {
    map: { value: null as THREE.Texture | null },
    relief: { value: small ? 4 : 7 },
    crop: { value: new THREE.Vector2(1, 1) },
    offset: { value: new THREE.Vector2() },
    shade: { value: new THREE.Color() },
    light: { value: new THREE.Color() },
    photo: { value: 0.3 },
  }
  const geometry = new THREE.PlaneGeometry(1, 1, small ? 80 : 128, small ? 48 : 72)
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.visible = false
  mesh.renderOrder = -10 // dessiné en premier…
  mesh.onAfterRender = () => renderer.clearDepth() // …puis les cubes passent toujours devant
  camera.add(mesh)

  let imageRatio = 16 / 9
  const texture = new THREE.TextureLoader().load(url, (t) => {
    const image = t.image as HTMLImageElement
    imageRatio = image.width / image.height
    mesh.visible = true
    onReady()
  })
  uniforms.map.value = texture
  const now = [0, 0, 0, 0, 0]

  return {
    paint() {
      // LinearSRGBColorSpace : la couleur passe telle quelle au shader
      uniforms.shade.value.setStyle(readToken('--decor-shade'), THREE.LinearSRGBColorSpace)
      uniforms.light.value.setStyle(readToken('--decor-light'), THREE.LinearSRGBColorSpace)
      uniforms.photo.value = Number(readToken('--decor-photo'))
    },
    /** u va de 0 (haut de page) à PATH.length - 1 */
    update(u: number, t: number, down: number) {
      const i = Math.min(PATH.length - 2, Math.max(0, Math.floor(u)))
      const x = Math.min(1, Math.max(0, u - i))
      // courbe de Catmull-Rom : la caméra traverse chaque point sans s’y arrêter
      for (let c = 0; c < 5; c++) {
        const a = PATH[Math.max(0, i - 1)][c], b = PATH[i][c], d = PATH[i + 1][c], e = PATH[Math.min(PATH.length - 1, i + 2)][c]
        now[c] = b + 0.5 * x * (d - a + x * (2 * a - 5 * b + 4 * d - e + x * (3 * (b - d) + e - a)))
      }
      const k = small ? 0.5 : 1 // trajet réduit sur mobile
      mesh.position.set(now[0] * k + Math.sin(t * 0.13) * 0.35, now[1] * k + Math.sin(t * 0.17) * 0.25, -DISTANCE + now[2] * k + down * 9)
      mesh.rotation.set(now[4] * k, now[3] * k, 0)

      // le plan est plus grand que l’écran pour ne jamais montrer ses bords
      const height = 2 * DISTANCE * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.6
      const width = height * Math.max(1.2, camera.aspect)
      mesh.scale.set(width, height, 1)
      const planeRatio = width / height
      uniforms.crop.value.set(Math.min(1, planeRatio / imageRatio) * 0.8, Math.min(1, imageRatio / planeRatio) * 0.72)
      // on descend dans l’image : du haut vers le bas, sans jamais revenir en arrière
      uniforms.offset.value.set(0, (0.5 - down) * (1 - uniforms.crop.value.y) * 0.95)
    },
    dispose() {
      camera.remove(mesh)
      ;[geometry, material, texture].forEach((x) => x.dispose())
    },
  }
}