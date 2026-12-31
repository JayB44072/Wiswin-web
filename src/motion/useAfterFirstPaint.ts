import { useEffect, useState } from 'react'

/** Passe à true après le premier affichage, quand le navigateur souffle un peu. */
export function useAfterFirstPaint(delay = 600) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let timer = 0, idle = 0
    const go = () => setReady(true)
    timer = window.setTimeout(() => {
      // Safari n’a pas requestIdleCallback : on lance directement
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(go, { timeout: 800 })
      else go()
    }, delay)
    return () => {
      window.clearTimeout(timer)
      if (idle) window.cancelIdleCallback(idle)
    }
  }, [delay])

  return ready
}