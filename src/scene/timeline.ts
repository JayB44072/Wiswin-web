// Relie le défilement aux formations en mesurant les vraies sections de la page.
const SECTIONS = ['.hero', '#concept', '#jeux', '#competition', '#valeurs', '.final']

export function measureStages(): [number, number][] {
  const vh = window.innerHeight
  const max = Math.max(1, document.documentElement.scrollHeight - vh)
  const keys: [number, number][] = [[0, 0]]
  SECTIONS.forEach((selector, stage) => {
    const el = document.querySelector<HTMLElement>(selector)
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const last = keys[keys.length - 1][0]
    // la forme est atteinte à l’entrée de la section, puis se repose jusqu’à sa sortie
    const reach = stage === 0 ? Math.min(vh * 0.12, max) : Math.min(max, Math.max(last + 1, top - vh * 0.2))
    const leave = Math.min(max, Math.max(reach, top + el.offsetHeight - vh * 0.85))
    keys.push([reach, stage], [leave, stage])
  })
  return keys
}

export function stageAt(keys: [number, number][], y: number) {
  let k = 0
  while (k < keys.length - 2 && y > keys[k + 1][0]) k++
  const [y0, a] = keys[k], [y1, b] = keys[k + 1] ?? keys[k]
  const x = y1 > y0 ? Math.min(1, Math.max(0, (y - y0) / (y1 - y0))) : 1
  return a + (b - a) * x
}