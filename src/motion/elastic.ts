// Transition lente et sans rebond : même scroll = même image, donc réversible.
const clamp = (v: number) => Math.min(1, Math.max(0, v))
// accélération et décélération très douces (dérivée nulle aux deux bouts)
const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10)

// 12 % de dérive permanente : le mouvement ne s’arrête jamais complètement
export const elasticStep = (x: number) => 0.12 * clamp(x) + 0.88 * smoother(clamp((x - 0.04) / 0.92))

export function elasticPosition(raw: number, count: number) {
  const i = Math.min(count - 2, Math.floor(raw))
  const x = raw - i
  return { position: i + elasticStep(x), speed: (elasticStep(x + 0.02) - elasticStep(x - 0.02)) / 0.04 }
}