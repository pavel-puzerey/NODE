import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

// Pre-log ammo figures ("rounds on hand before the app" / "rounds used before the app")
// are stored in Supabase (table: ammo_settings, one row per user) so they are the same on
// every device. Values previously kept in this browser's localStorage are copied up once.

const LS_ON_HAND = 'ammo_global_offset'
const LS_USED = 'ammo_global_used_offset'

function readLocal(key: string): number {
  try { const v = localStorage.getItem(key); return v ? parseInt(v) || 0 : 0 } catch { return 0 }
}

export function useAmmoSettings() {
  const { user } = useAuth()
  const [onHandOffset, setOnHandOffset] = useState(0)
  const [usedOffset, setUsedOffset] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const write = useCallback(async (onHand: number, used: number) => {
    if (!user) return false
    const { error } = await supabase.from('ammo_settings').upsert(
      { user_id: user.id, global_offset: onHand, global_used_offset: used, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' },
    )
    if (error) { console.error('save ammo_settings:', error.message); setError(error.message); return false }
    setError(null)
    return true
  }, [user])

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user) { setLoaded(true); return }
      const { data, error } = await supabase
        .from('ammo_settings').select('global_offset, global_used_offset').eq('user_id', user.id).maybeSingle()
      if (cancelled) return
      if (error) { console.error('fetch ammo_settings:', error.message); setError(error.message); setLoaded(true); return }

      let onHand = data?.global_offset ?? 0
      let used = data?.global_used_offset ?? 0
      // One-time copy of values saved by older versions in this browser.
      const lsOn = readLocal(LS_ON_HAND), lsUsed = readLocal(LS_USED)
      if ((onHand === 0 && lsOn > 0) || (used === 0 && lsUsed > 0)) {
        const nextOn = onHand === 0 ? lsOn : onHand
        const nextUsed = used === 0 ? lsUsed : used
        if (await write(nextOn, nextUsed)) {
          onHand = nextOn; used = nextUsed
          try { localStorage.removeItem(LS_ON_HAND); localStorage.removeItem(LS_USED) } catch {}
        } else {
          onHand = nextOn; used = nextUsed // still show them; the save will retry on next edit
        }
      }
      if (!cancelled) { setOnHandOffset(onHand); setUsedOffset(used); setLoaded(true) }
    }
    load()
    return () => { cancelled = true }
  }, [user, write])

  const saveOnHand = useCallback(async (n: number) => {
    const prev = onHandOffset
    setOnHandOffset(n)
    if (!(await write(n, usedOffset))) setOnHandOffset(prev)
  }, [onHandOffset, usedOffset, write])

  const saveUsed = useCallback(async (n: number) => {
    const prev = usedOffset
    setUsedOffset(n)
    if (!(await write(onHandOffset, n))) setUsedOffset(prev)
  }, [onHandOffset, usedOffset, write])

  return { onHandOffset, usedOffset, loaded, error, saveOnHand, saveUsed }
}
