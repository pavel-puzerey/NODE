import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { MatchStatRecord, StageResult } from '../utils/matchStats'

// Stage-level results, placing, travel and entry fee for each match. Stored in Supabase table match_stats
// (one row per Match Calendar event; the stages live in a jsonb column).

export interface SaveResult { ok: boolean; error?: string }

function toRecord(r: any): MatchStatRecord {
  return {
    id: r.id, matchId: r.match_id, matchName: r.match_name ?? '', matchDate: r.match_date ?? '',
    rifleId: r.rifle_id ?? '', placing: r.place ?? null, competitors: r.competitors ?? null,
    miles: r.miles === null || r.miles === undefined ? null : Number(r.miles),
    entryFee: r.entry_fee === null || r.entry_fee === undefined ? null : Number(r.entry_fee),
    notes: r.notes ?? '',
    winnerHitPct: r.winner_hit_pct === null || r.winner_hit_pct === undefined ? null : Number(r.winner_hit_pct),
    stages: Array.isArray(r.stages) ? (r.stages as StageResult[]) : [],
  }
}

export function useMatchStats() {
  const { user } = useAuth()
  const [records, setRecords] = useState<MatchStatRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user) { setRecords([]); setLoading(false); return }
      const { data, error } = await supabase.from('match_stats').select('*').eq('user_id', user.id).order('match_date', { ascending: false })
      if (cancelled) return
      if (error) { console.error('fetch match_stats:', error.message); setLoadError(error.message) }
      else { setLoadError(null); setRecords((data ?? []).map(toRecord)) }
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [user])

  const saveRecord = useCallback(async (rec: MatchStatRecord): Promise<SaveResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const exists = records.some(r => r.id === rec.id)
    const row = {
      match_id: rec.matchId, match_name: rec.matchName, match_date: rec.matchDate || null, rifle_id: rec.rifleId || null,
      place: rec.placing, competitors: rec.competitors, miles: rec.miles, entry_fee: rec.entryFee,
      notes: rec.notes, winner_hit_pct: rec.winnerHitPct, stages: rec.stages, updated_at: new Date().toISOString(),
    }
    const { error } = exists
      ? await supabase.from('match_stats').update(row).eq('id', rec.id)
      : await supabase.from('match_stats').insert({ id: rec.id, user_id: user.id, ...row })
    if (error) { console.error('save match_stats:', error.message); return { ok: false, error: error.message } }
    setRecords(prev => exists ? prev.map(r => r.id === rec.id ? rec : r) : [rec, ...prev])
    return { ok: true }
  }, [user, records])

  const deleteRecord = useCallback(async (id: string): Promise<SaveResult> => {
    const { error } = await supabase.from('match_stats').delete().eq('id', id)
    if (error) { console.error('delete match_stats:', error.message); return { ok: false, error: error.message } }
    setRecords(prev => prev.filter(r => r.id !== id))
    return { ok: true }
  }, [])

  return { records, loading, loadError, saveRecord, deleteRecord }
}
