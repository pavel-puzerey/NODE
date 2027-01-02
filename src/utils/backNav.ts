import { useEffect, useRef } from 'react'

// Browser Back / phone back-gesture support.
//  - Each module you open is a history step (App.tsx pushes it).
//  - Each pop-up registers an extra step while it is open, so Back closes the pop-up first.
// One popstate listener (in App.tsx) calls consumePop() before it changes module.

interface Entry { id: number; close: () => void }
const stack: Entry[] = []
let seq = 0
let ignorePops = 0

/** Registers an open pop-up. Returns the function that unregisters it when it is closed some other way. */
export function pushOverlay(close: () => void): () => void {
  const id = ++seq
  stack.push({ id, close })
  try { history.pushState({ ...(history.state || {}), overlay: id }, '') } catch { /* history unavailable */ }
  return () => {
    const i = stack.findIndex(e => e.id === id)
    if (i === -1) return                                  // already closed by the Back button
    stack.splice(i, 1)
    // Closed with a button: drop the history step we added, so the next Back goes where the person expects.
    if (history.state && history.state.overlay === id) { ignorePops++; history.back() }
  }
}

/** Called from the popstate handler. True when the event closed a pop-up (or was our own clean-up) and the module must not change. */
export function consumePop(): boolean {
  if (ignorePops > 0) { ignorePops--; return true }
  const top = stack.pop()
  if (top) { top.close(); return true }
  return false
}

/** While `active` is true, the Back button closes the pop-up by calling `onClose`. */
export function useBackClose(active: boolean, onClose: () => void) {
  const ref = useRef(onClose)
  ref.current = onClose
  useEffect(() => {
    if (!active) return
    // Registered on the next tick: React's development mode mounts, unmounts and re-mounts effects straight away,
    // and that must not add and remove history steps.
    let unregister: (() => void) | null = null
    const t = window.setTimeout(() => { unregister = pushOverlay(() => ref.current()) }, 0)
    return () => { window.clearTimeout(t); unregister?.() }
  }, [active])
}
