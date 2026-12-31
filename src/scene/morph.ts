// Métamorphose d’une formation vers la suivante : préparation, étirement,
// propagation, recomposition, stabilisation. Tout dépend de f : c’est réversible.
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (x: number) => x * x * (3 - 2 * x)

export function morph(out: number[], A: number[], B: number[], f: number, i: number, j: number, n: number) {
  const k = i * n + j
  // la vague part d’un coin et traverse la structure
  const delay = ((i + j) / (2 * n)) * 0.36 + (Math.sin(k * 12.9898) * 0.5 + 0.5) * 0.06
  const q = clamp((f - delay) / 0.58)
  if (q <= 0) { for (let c = 0; c < 9; c++) out[c] = A[c]; return 0 }
  if (q >= 1) { for (let c = 0; c < 9; c++) out[c] = B[c]; return 0 }

  const prepare = q < 0.16 ? Math.sin((q / 0.16) * Math.PI) : 0
  const travel = smooth(clamp((q - 0.12) / 0.76))
  const energy = Math.sin(travel * Math.PI)
  const settle = q > 0.76 ? Math.sin(((q - 0.76) / 0.24) * Math.PI * 3) * (1 - q) * 1.6 : 0
  for (let c = 0; c < 9; c++) out[c] = A[c] + (B[c] - A[c]) * travel

  const phase = q * Math.PI * 2 - (i + j) * 0.35
  out[0] += Math.sin(phase) * energy * 1.1
  out[1] += Math.sin(phase * 1.3 + k) * energy * 1.3
  out[2] += Math.cos(phase) * energy * 1.6
  // étirement différent sur chaque axe, puis retour au cube
  out[3] *= 1 + energy * 1.1 * Math.max(0, Math.sin(phase)) + prepare * 0.22 + settle * 0.6
  out[4] *= 1 + energy * 1.5 * Math.max(0, Math.sin(phase + 2.1)) - prepare * 0.3 - settle
  out[5] *= 1 + energy * 1.1 * Math.max(0, Math.sin(phase + 4.2)) + prepare * 0.22 + settle * 0.6
  out[6] += energy * Math.sin(k) * 0.9
  out[7] += energy * Math.cos(k * 1.7) * 0.9
  return energy
}