// Trajectoire 3D d’un concept. d = distance au premier plan :
//   d = 1  : le suivant, au fond
//   d = 0  : le concept actif
//   d = -1 : le précédent, parti
const clamp = (v: number) => Math.min(1, Math.max(0, v))

export function arcPose(d: number, width: number, height: number, small: boolean) {
  const depth = small ? 620 : 1100 // recul au fond
  const side = width * (small ? 0.16 : 0.24) // ampleur de la courbe
  const maxBlur = small ? 3 : 8

  if (d >= 0) {
    // Arrivée : un quart de cercle, du fond vers l’avant, en contournant par la droite
    const a = Math.min(d, 1.4) * (Math.PI / 2)
    return {
      x: Math.sin(a) * side + Math.sin(a * 2) * side * 0.55,
      y: -(1 - Math.cos(a)) * height * 0.16,
      z: -(1 - Math.cos(a)) * depth,
      rotateY: -Math.sin(a) * (small ? 16 : 28),
      rotateZ: Math.sin(a) * 4,
      blur: clamp((d - 0.35) / 0.65) * maxBlur, // net dès que la recomposition se voit
      opacity: d <= 1 ? 1 - Math.pow(d, 3) * 0.7 : clamp(1.4 - d) * 0.65,
    }
  }
  // Départ : la courbe complémentaire, vers la gauche et vers la caméra
  const p = -d
  const a = Math.min(p, 1) * Math.PI
  return {
    x: -Math.sin(a / 2) * side * 1.7,
    y: (1 - Math.cos(a / 2)) * height * 0.22,
    z: Math.sin(a / 2) * (small ? 140 : 300),
    rotateY: Math.sin(a / 2) * (small ? 18 : 32),
    rotateZ: -Math.sin(a / 2) * 4,
    blur: clamp((p - 0.35) / 0.65) * maxBlur,
    opacity: clamp(1 - p * 1.35),
  }
}