// Que survole-t-on ? Calculé une fois à l’entrée sur un élément, pas à chaque mouvement.
export type Kind = 'default' | 'link' | 'button' | 'image' | 'video' | 'label' | 'forbidden' | 'text'
export interface Context { kind: Kind; el: Element | null; label: string; size: number }

const make = (kind: Kind, el: Element | null = null, label = '', size = 0): Context => ({ kind, el, label, size })

export function readContext(target: Element | null): Context {
  if (!target) return make('default')
  const off = target.closest(':disabled, [aria-disabled="true"]')
  if (off) return make('forbidden', off)
  const tagged = target.closest('[data-cursor]')
  if (tagged) return make('label', tagged, tagged.getAttribute('data-cursor') ?? '')
  const button = target.closest('button, .btn, .wn-cta, [role="button"]')
  if (button) return make('button', button)
  const link = target.closest('a, summary, label')
  if (link) return make('link', link)
  const video = target.closest('video')
  if (video) return make('video', video)
  const image = target.closest('img, picture, [role="img"]')
  if (image) return make('image', image)
  // texte sélectionnable : l’élément contient directement des caractères
  const hasText = target.matches('input, textarea') || Array.from(target.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim())
  const style = getComputedStyle(target)
  if (hasText && style.userSelect !== 'none') return make('text', target, '', Math.min(48, parseFloat(style.fontSize) * 1.15))
  return make('default')
}