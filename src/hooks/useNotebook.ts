import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

// All Notebook entries (notes, action items, training schedule, match notes, load development
// notes, wish list, range checklist, ranges) live in one Supabase table: notebook_items.

export type NotebookKind = 'note' | 'action' | 'training' | 'match' | 'loaddev' | 'wish' | 'range'

export interface NotebookItem {
  id: string
  kind: NotebookKind
  title: string
  body: string
  done: boolean
  data: Record<string, string>
  createdAt?: string
}

export interface NotebookResult { ok: boolean; error?: string }

function toItem(r: any): NotebookItem {
  return {
    id: r.id,
    kind: r.kind,
    title: r.title ?? '',
    body: r.body ?? '',
    done: !!r.done,
    data: r.data && typeof r.data === 'object' ? r.data : {},
    createdAt: r.created_at,
  }
}

export function useNotebook() {
  const { user } = useAuth()
  const [items, setItems] = useState<NotebookItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user) { setItems([]); setLoading(false); return }
      const { data, error } = await supabase
        .from('notebook_items').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      if (cancelled) return
      if (error) { console.error('fetch notebook_items:', error.message); setLoadError(error.message) }
      else { setLoadError(null); setItems((data ?? []).map(toItem)) }
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [user])

  const saveItem = useCallback(async (item: NotebookItem): Promise<NotebookResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const exists = items.some(i => i.id === item.id)
    const row = { kind: item.kind, title: item.title, body: item.body, done: item.done, data: item.data, updated_at: new Date().toISOString() }
    const { error } = exists
      ? await supabase.from('notebook_items').update(row).eq('id', item.id)
      : await supabase.from('notebook_items').insert({ id: item.id, user_id: user.id, ...row })
    if (error) { console.error('save notebook_items:', error.message); return { ok: false, error: error.message } }
    setItems(prev => exists ? prev.map(i => i.id === item.id ? { ...item, createdAt: i.createdAt } : i)
                            : [{ ...item, createdAt: new Date().toISOString() }, ...prev])
    return { ok: true }
  }, [user, items])

  const saveMany = useCallback(async (newItems: NotebookItem[]): Promise<NotebookResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const rows = newItems.map(i => ({ id: i.id, user_id: user.id, kind: i.kind, title: i.title, body: i.body, done: i.done, data: i.data }))
    const { error } = await supabase.from('notebook_items').insert(rows)
    if (error) { console.error('insert notebook_items:', error.message); return { ok: false, error: error.message } }
    setItems(prev => [...newItems.map(i => ({ ...i, createdAt: new Date().toISOString() })), ...prev])
    return { ok: true }
  }, [user])

  const setDone = useCallback(async (id: string, done: boolean): Promise<NotebookResult> => {
    const { error } = await supabase.from('notebook_items').update({ done, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) { console.error('update notebook_items:', error.message); return { ok: false, error: error.message } }
    setItems(prev => prev.map(i => i.id === id ? { ...i, done } : i))
    return { ok: true }
  }, [])

  const resetDone = useCallback(async (kind: NotebookKind): Promise<NotebookResult> => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const { error } = await supabase.from('notebook_items').update({ done: false }).eq('user_id', user.id).eq('kind', kind)
    if (error) { console.error('reset notebook_items:', error.message); return { ok: false, error: error.message } }
    setItems(prev => prev.map(i => i.kind === kind ? { ...i, done: false } : i))
    return { ok: true }
  }, [user])

  const deleteItem = useCallback(async (id: string): Promise<NotebookResult> => {
    const { error } = await supabase.from('notebook_items').delete().eq('id', id)
    if (error) { console.error('delete notebook_items:', error.message); return { ok: false, error: error.message } }
    setItems(prev => prev.filter(i => i.id !== id))
    return { ok: true }
  }, [])

  return { items, loading, loadError, saveItem, saveMany, setDone, resetDone, deleteItem }
}
