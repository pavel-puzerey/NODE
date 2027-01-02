import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { CustomDrill, DrillCategory, DrillDifficulty } from '../data/drillLibrary'

// Custom drills and favorites for the Drill Center. Both are stored in Supabase
// (tables: custom_drills, drill_favorites) so they persist across refreshes and devices.

export interface DrillSaveResult { ok: boolean; error?: string }

// ── Custom drills ────────────────────────────────────────────────────────────

function toDrill(r: any): CustomDrill {
  return {
    id: r.id,
    custom: true,
    name: r.name ?? '',
    category: (r.category ?? 'Fundamentals') as DrillCategory,
    difficulty: (r.difficulty ?? 'Beginner') as DrillDifficulty,
    summary: r.summary ?? '',
    distance: r.distance ?? '',
    rounds: r.rounds ?? '',
    timeLimit: r.time_limit ?? '',
    position: r.position ?? '',
    equipment: Array.isArray(r.equipment) ? r.equipment : [],
    setup: r.setup ?? '',
    procedure: Array.isArray(r.procedure) ? r.procedure : [],
    scoring: r.scoring ?? '',
    standard: r.standard ?? '',
    tips: Array.isArray(r.tips) ? r.tips : [],
    createdAt: r.created_at,
  }
}

function fromDrill(d: CustomDrill, userId: string) {
  return {
    user_id: userId,
    name: d.name,
    category: d.category,
    difficulty: d.difficulty,
    summary: d.summary || null,
    distance: d.distance || null,
    rounds: d.rounds || null,
    time_limit: d.timeLimit || null,
    position: d.position || null,
    equipment: d.equipment,
    setup: d.setup || null,
    procedure: d.procedure,
    scoring: d.scoring || null,
    standard: d.standard || null,
    tips: d.tips,
  }
}

export function useCustomDrills() {
  const { user } = useAuth()
  const [drills, setDrills] = useState<CustomDrill[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user) { setDrills([]); setLoading(false); return }
    setLoading(true)
    const { data, error } = await supabase
      .from('custom_drills')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (error) console.error('fetch custom_drills:', error.message)
    if (data) setDrills(data.map(toDrill))
    setLoading(false)
  }, [user])

  useEffect(() => { load() }, [load])

  // Insert (when the id is not saved yet) or update. State only changes after Supabase accepts it.
  const saveDrill = useCallback(async (drill: CustomDrill): Promise<DrillSaveResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const exists = drills.some(d => d.id === drill.id)
    const row = fromDrill(drill, user.id)
    const { error } = exists
      ? await supabase.from('custom_drills').update(row).eq('id', drill.id)
      : await supabase.from('custom_drills').insert({ id: drill.id, ...row })
    if (error) {
      console.error('save custom_drills:', error.message)
      return { ok: false, error: error.message }
    }
    setDrills(prev => exists ? prev.map(d => d.id === drill.id ? drill : d) : [drill, ...prev])
    return { ok: true }
  }, [user, drills])

  const deleteDrill = useCallback(async (id: string): Promise<DrillSaveResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const { error } = await supabase.from('custom_drills').delete().eq('id', id)
    if (error) {
      console.error('delete custom_drills:', error.message)
      return { ok: false, error: error.message }
    }
    setDrills(prev => prev.filter(d => d.id !== id))
    return { ok: true }
  }, [user])

  return { drills, loading, saveDrill, deleteDrill }
}

// ── Favorites ────────────────────────────────────────────────────────────────

export function useDrillFavorites() {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState<Set<string>>(new Set())

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user) { setFavorites(new Set()); return }
      const { data, error } = await supabase
        .from('drill_favorites')
        .select('drill_id')
        .eq('user_id', user.id)
      if (error) console.error('fetch drill_favorites:', error.message)
      if (!cancelled && data) setFavorites(new Set(data.map((r: any) => r.drill_id as string)))
    }
    load()
    return () => { cancelled = true }
  }, [user])

  const toggleFavorite = useCallback(async (drillId: string): Promise<DrillSaveResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const isFav = favorites.has(drillId)
    const { error } = isFav
      ? await supabase.from('drill_favorites').delete().eq('user_id', user.id).eq('drill_id', drillId)
      : await supabase.from('drill_favorites').insert({ user_id: user.id, drill_id: drillId })
    if (error) {
      console.error('toggle drill_favorites:', error.message)
      return { ok: false, error: error.message }
    }
    setFavorites(prev => {
      const next = new Set(prev)
      if (isFav) next.delete(drillId); else next.add(drillId)
      return next
    })
    return { ok: true }
  }, [user, favorites])

  return { favorites, toggleFavorite }
}
