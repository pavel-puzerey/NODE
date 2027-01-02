import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

// Which dies were used for each load recipe (sizing, expander mandrel, seating). Stored in Supabase table load_dies,
// one row per load, so it does not change the existing loads table or its hook.

export interface LoadDies { loadId: string; sizingDie: string; mandrelDie: string; seatingDie: string }
export interface SaveResult { ok: boolean; error?: string }

const empty = (d: Partial<LoadDies>) => !(d.sizingDie || '').trim() && !(d.mandrelDie || '').trim() && !(d.seatingDie || '').trim()

export function useLoadDies() {
  const { user } = useAuth()
  const [dies, setDies] = useState<Record<string, LoadDies>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user) { setDies({}); setLoading(false); return }
      const { data, error } = await supabase.from('load_dies').select('*').eq('user_id', user.id)
      if (cancelled) return
      if (error) { console.error('fetch load_dies:', error.message); setLoadError(error.message) }
      else {
        setLoadError(null)
        const map: Record<string, LoadDies> = {}
        for (const r of (data ?? []) as any[]) map[r.load_id] = { loadId: r.load_id, sizingDie: r.sizing_die ?? '', mandrelDie: r.mandrel_die ?? '', seatingDie: r.seating_die ?? '' }
        setDies(map)
      }
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [user])

  const saveDies = useCallback(async (loadId: string, d: Partial<LoadDies>): Promise<SaveResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    if (empty(d)) {
      // nothing to keep: remove any saved row
      const { error } = await supabase.from('load_dies').delete().eq('user_id', user.id).eq('load_id', loadId)
      if (error) { console.error('clear load_dies:', error.message); return { ok: false, error: error.message } }
      setDies(prev => { const n = { ...prev }; delete n[loadId]; return n })
      return { ok: true }
    }
    const next: LoadDies = { loadId, sizingDie: (d.sizingDie || '').trim(), mandrelDie: (d.mandrelDie || '').trim(), seatingDie: (d.seatingDie || '').trim() }
    const { error } = await supabase.from('load_dies').upsert({
      user_id: user.id, load_id: loadId, sizing_die: next.sizingDie, mandrel_die: next.mandrelDie, seating_die: next.seatingDie,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,load_id' })
    if (error) { console.error('save load_dies:', error.message); return { ok: false, error: error.message } }
    setDies(prev => ({ ...prev, [loadId]: next }))
    return { ok: true }
  }, [user])

  const deleteDies = useCallback(async (loadId: string): Promise<SaveResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const { error } = await supabase.from('load_dies').delete().eq('user_id', user.id).eq('load_id', loadId)
    if (error) { console.error('delete load_dies:', error.message); return { ok: false, error: error.message } }
    setDies(prev => { const n = { ...prev }; delete n[loadId]; return n })
    return { ok: true }
  }, [user])

  return { dies, loading, loadError, saveDies, deleteDies }
}
