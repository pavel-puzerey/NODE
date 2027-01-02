import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Rifle, Barrel, Load, GearItem, Accessory, Glass, RangeSession, MatchEvent } from '../types'

// ── helpers ──────────────────────────────────────────────────────────────────

function toBarrel(b: any, rifleId: string): Barrel {
  return {
    id: b.id, rifleId,
    brand: b.brand, length: b.length ?? 0,
    twist: b.twist ?? undefined, contour: b.contour ?? undefined,
    material: b.material ?? undefined, threading: b.threading ?? undefined,
    installedDate: b.installed_date ?? undefined,
    retiredDate: b.retired_date ?? undefined,
    barrelLifeRounds: b.barrel_life_rounds ?? undefined,
    roundOffset: b.round_offset ?? undefined,
    notes: b.notes ?? undefined,
    active: b.active ?? false,
    retired: b.retired ?? false,
    createdAt: b.created_at,
  }
}

function fromBarrel(b: Barrel, rifleId: string, userId: string) {
  return {
    id: b.id, rifle_id: rifleId, user_id: userId,
    brand: b.brand, length: b.length,
    twist: b.twist ?? null, contour: b.contour ?? null,
    material: b.material ?? null, threading: b.threading ?? null,
    installed_date: b.installedDate ?? null,
    retired_date: b.retiredDate ?? null,
    barrel_life_rounds: b.barrelLifeRounds ?? null,
    round_offset: b.roundOffset ?? null,
    notes: b.notes ?? null,
    active: b.active, retired: b.retired,
  }
}

function toRifle(r: any): Rifle {
  const barrels: Barrel[] = (r.rifle_barrels ?? []).map((b: any) => toBarrel(b, r.id))
  return {
    id: r.id, userId: r.user_id, action: r.action, caliber: r.caliber,
    barrelBrand: r.barrel_brand, barrelLength: r.barrel_length,
    chassis: r.chassis, trigger: r.trigger,
    name: r.name ?? undefined,
    barrels,
    createdAt: r.created_at,
    // pass through any extra fields (gas system, etc.)
    ...(r.rifle_type         ? { rifleType: r.rifle_type }                 : {}),
    ...(r.trigger_weight_lbs ? { triggerWeightLbs: r.trigger_weight_lbs } : {}),
    ...(r.gas_system_length  ? { gasSystemLength: r.gas_system_length }   : {}),
    ...(r.gas_block_type     ? { gasBlockType: r.gas_block_type }         : {}),
    ...(r.bcg_type           ? { bcgType: r.bcg_type }                   : {}),
    ...(r.buffer_type        ? { bufferType: r.buffer_type }             : {}),
    ...(r.buffer_spring      ? { bufferSpring: r.buffer_spring }         : {}),
    ...(r.handguard          ? { handguard: r.handguard }                : {}),
  } as any
}
function fromRifle(r: Partial<Rifle>, userId: string) {
  const row: any = {
    user_id: userId, action: r.action, caliber: r.caliber,
    barrel_brand: r.barrelBrand, barrel_length: r.barrelLength,
    chassis: r.chassis, trigger: r.trigger,
    name: (r as any).name ?? null,
    rifle_type: (r as any).rifleType ?? null,
    trigger_weight_lbs: (r as any).triggerWeightLbs ?? null,
    gas_system_length: (r as any).gasSystemLength ?? null,
    gas_block_type: (r as any).gasBlockType ?? null,
    bcg_type: (r as any).bcgType ?? null,
    buffer_type: (r as any).bufferType ?? null,
    buffer_spring: (r as any).bufferSpring ?? null,
    handguard: (r as any).handguard ?? null,
  }
  return row
}

function toLoad(r: any): Load {
  return { id: r.id, userId: r.user_id, bulletId: r.bullet_id, caseId: r.case_id,
    powderId: r.powder_id, primerId: r.primer_id, charge: r.charge, oal: r.oal,
    seatingDepthIn: r.seating_depth_in, distanceFromLands: r.distance_from_lands ?? 0,
    cbto: r.cbto ?? 0, neckTensionIn: r.neck_tension_in,
    notes: r.notes, createdAt: r.created_at }
}
function fromLoad(l: Partial<Load>, userId: string) {
  return { user_id: userId, bullet_id: l.bulletId, case_id: l.caseId,
    powder_id: l.powderId, primer_id: l.primerId, charge: l.charge, oal: l.oal,
    seating_depth_in: l.seatingDepthIn, distance_from_lands: l.distanceFromLands,
    cbto: l.cbto, neck_tension_in: l.neckTensionIn, notes: l.notes }
}

function toGear(r: any): GearItem {
  return { id: r.id, userId: r.user_id, gearType: r.gear_type, brand: r.brand,
    model: r.model, weight: r.weight, diameter: r.diameter, lot: r.lot,
    primerSize: r.primer_size, notes: r.notes, createdAt: r.created_at }
}
function fromGear(g: Partial<GearItem>, userId: string) {
  return { user_id: userId, gear_type: g.gearType, brand: g.brand, model: g.model,
    weight: g.weight, diameter: g.diameter, lot: g.lot,
    primer_size: g.primerSize, notes: g.notes }
}

function toAccessory(r: any): Accessory {
  return { id: r.id, userId: r.user_id, accessoryType: r.accessory_type,
    brand: r.brand, model: r.model, weight: r.weight,
    notes: r.notes, createdAt: r.created_at }
}
function fromAccessory(a: Partial<Accessory>, userId: string) {
  return { user_id: userId, accessory_type: a.accessoryType, brand: a.brand,
    model: a.model, weight: a.weight, notes: a.notes }
}

function toGlass(r: any): Glass {
  return { id: r.id, userId: r.user_id, type: r.type, brand: r.brand, model: r.model,
    magnification: r.magnification, reticle: r.reticle, tubeSize: r.tube_size,
    turretType: r.turret_type, objectiveLens: r.objective_lens, eyepiece: r.eyepiece,
    hasReticle: r.has_reticle, prismType: r.prism_type, fieldOfView: r.field_of_view,
    weight: r.weight, maxRange: r.max_range, angleComp: r.angle_comp,
    ballisticCalc: r.ballistic_calc, notes: r.notes, createdAt: r.created_at,
    reticleImageUrl: r.reticle_image_url || undefined } as any
}
function fromGlass(g: Partial<Glass>, userId: string) {
  return { user_id: userId, type: g.type, brand: g.brand, model: g.model,
    magnification: g.magnification, reticle: g.reticle, tube_size: g.tubeSize,
    turret_type: g.turretType, objective_lens: g.objectiveLens, eyepiece: g.eyepiece,
    has_reticle: g.hasReticle, prism_type: g.prismType, field_of_view: g.fieldOfView,
    weight: g.weight, max_range: g.maxRange, angle_comp: g.angleComp,
    ballistic_calc: g.ballisticCalc, notes: g.notes,
    reticle_image_url: (g as any).reticleImageUrl || null }
}

function toSession(r: any): RangeSession {
  return {
    id: r.id,
    rifleId: r.rifle_id,
    loadId: r.load_id,
    sessionDate: r.session_date,
    notes: r.notes || undefined,
    conditions: (r.temperature != null) ? {
      temperature: r.temperature, windSpeed: r.wind_speed,
      windDirection: r.wind_direction, humidity: r.humidity, pressure: r.pressure
    } : undefined,
    groups: (r.range_groups || []).map((g: any) => ({
      id: g.id, groupId: g.group_id, groupSize: g.group_size ?? 0,
      extremeSpread: g.extreme_spread ?? 0, groupSd: g.group_sd ?? 0,
      rounds: g.rounds ?? 0, velocityEs: g.velocity_es ?? 0, velocitySd: g.velocity_sd ?? 0,
      velocities: g.velocities || undefined,
      velocityTimes: g.velocity_times || undefined,
      distance: g.distance || undefined,
      targetPhotoUrl: g.target_photo_url || undefined,
    })),
    zeroDrift: r.zero_drift || undefined,
    zeroDriftUnit: r.zero_drift_unit || undefined,
    ammoType: r.ammo_type || undefined,
    ammoUsageId: r.ammo_usage_id || undefined,
    shotsFired: r.shots_fired ?? undefined,
    createdAt: r.created_at,
  } as any
}

function toMatch(r: any): MatchEvent {
  return { id: r.id, name: r.name, date: r.date, time: r.time,
    isAllDay: r.is_all_day, reminder: r.reminder, notes: r.notes }
}
function fromMatch(m: Partial<MatchEvent>, userId: string) {
  return { user_id: userId, name: m.name, date: m.date, time: m.time,
    is_all_day: m.isAllDay, reminder: m.reminder, notes: m.notes }
}

// ── TorqueSpec ────────────────────────────────────────────────────────────────

export interface TorqueSpec {
  id: string;
  userId: string;
  rifleId: string;
  component: string;
  location: string;
  torqueValue: string;
  unit: 'in-lbs' | 'ft-lbs' | 'Nm';
  notes: string;
  createdAt: string;
}

function toTorqueSpec(r: any): TorqueSpec {
  return {
    id: r.id,
    userId: r.user_id,
    rifleId: r.rifle_id,
    component: r.component,
    location: r.location || '',
    torqueValue: r.torque_value,
    unit: r.unit,
    notes: r.notes || '',
    createdAt: r.created_at,
  }
}
function fromTorqueSpec(t: Partial<TorqueSpec>, userId: string) {
  return {
    user_id: userId,
    rifle_id: t.rifleId,
    component: t.component,
    location: t.location || null,
    torque_value: t.torqueValue,
    unit: t.unit,
    notes: t.notes || null,
  }
}

// ── generic CRUD hook factory ─────────────────────────────────────────────────

function useTable<T extends { id: string }>(
  table: string,
  toT: (r: any) => T,
  fromT: (item: Partial<T>, userId: string) => any,
  orderBy = 'created_at',
  extraSelect = ''
) {
  const { user } = useAuth()
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }
    setLoading(true)
    const { data } = await supabase
      .from(table)
      .select(`*${extraSelect}`)
      .eq('user_id', user.id)
      .order(orderBy, { ascending: false })
    if (data) setItems(data.map(toT))
    setLoading(false)
  }, [user])

  useEffect(() => { fetch() }, [fetch])

  const itemsRef = useRef<T[]>([])
  itemsRef.current = items

  const setItemsWrapper = useCallback(async (value: T[] | ((prev: T[]) => T[])) => {
    if (!user) return
    const prev = itemsRef.current
    const next = typeof value === 'function' ? value(prev) : value

    const prevIds = new Set(prev.map(i => i.id))
    const nextIds = new Set(next.map(i => i.id))

    const added   = next.filter(i => !prevIds.has(i.id))
    const removed = prev.filter(i => !nextIds.has(i.id))
    const updated = next.filter(i => prevIds.has(i.id) && JSON.stringify(i) !== JSON.stringify(prev.find(p => p.id === i.id)))

    for (const item of added) {
      const row = { id: item.id, ...fromT(item, user.id) }
      const { error } = await supabase.from(table).insert(row)
      if (error) console.error(`insert ${table}:`, error.message, row)
    }
    for (const item of removed) {
      const { error } = await supabase.from(table).delete().eq('id', item.id)
      if (error) console.error(`delete ${table}:`, error.message)
    }
    for (const item of updated) {
      const updateRow = fromT(item, user.id)
      const { error } = await supabase.from(table).update(updateRow).eq('id', item.id)
      if (error) console.error(`update ${table}:`, error.message)
    }

    setItems(next)
  }, [user])

  return [items, setItemsWrapper, loading] as const
}

// ── Sessions (special — has child groups) ────────────────────────────────────

const sessionRow = (s: RangeSession, userId: string) => ({
  id: s.id, user_id: userId,
  rifle_id: (s as any).rifleId || null,
  load_id: (s as any).loadId || null,
  session_date: s.sessionDate,
  notes: (s as any).notes || null,
  temperature: s.conditions?.temperature ?? null,
  wind_speed: s.conditions?.windSpeed ?? null,
  wind_direction: s.conditions?.windDirection ?? null,
  humidity: s.conditions?.humidity ?? null,
  pressure: s.conditions?.pressure ?? null,
  zero_drift: (s as any).zeroDrift ?? null,
  zero_drift_unit: (s as any).zeroDriftUnit ?? null,
  ammo_type: (s as any).ammoType ?? null,
  ammo_usage_id: (s as any).ammoUsageId ?? null,
  shots_fired: (s as any).shotsFired ?? null,
})

const groupRows = (s: RangeSession, sessionId: string) =>
  s.groups.map(g => ({
    id: g.id, session_id: sessionId, group_id: g.groupId,
    group_size: g.groupSize ?? null,
    extreme_spread: g.extremeSpread ?? null,
    group_sd: g.groupSd ?? null,
    rounds: g.rounds ?? null,
    velocity_es: g.velocityEs ?? null,
    velocity_sd: g.velocitySd ?? null,
    velocities: (g as any).velocities ?? null,
    velocity_times: (g as any).velocityTimes ?? null,
    distance: (g as any).distance ?? null,
    target_photo_url: (g as any).targetPhotoUrl ?? null,
  }))

function useSessions() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<RangeSession[]>([])
  const sessionsRef = useRef<RangeSession[]>([])
  sessionsRef.current = sessions
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!user) { setSessions([]); setLoading(false); return }
    setLoading(true)
    const { data, error } = await supabase
      .from('range_sessions')
      .select('*, range_groups(*)')
      .eq('user_id', user.id)
      .order('session_date', { ascending: false })
    if (error) console.error('fetch sessions:', error)
    if (data) setSessions(data.map(toSession))
    setLoading(false)
  }, [user])

  useEffect(() => { fetch() }, [fetch])

  const setSessionsWrapper = useCallback(async (value: RangeSession[] | ((prev: RangeSession[]) => RangeSession[])) => {
    if (!user) return
    const prev = sessionsRef.current
    const next = typeof value === 'function' ? value(prev) : value

    const prevIds = new Set(prev.map(s => s.id))
    const nextIds = new Set(next.map(s => s.id))


    // Deletions
    const toDelete = prev.filter(s => !nextIds.has(s.id))
    for (const s of toDelete) {
      const { error } = await supabase.from('range_sessions').delete().eq('id', s.id)
      if (error) console.error('delete session:', error)
    }

    // Additions
    const toAdd = next.filter(s => !prevIds.has(s.id))
    for (const s of toAdd) {
      const row = sessionRow(s, user.id)
        const { error: se } = await supabase.from('range_sessions').insert(row)
      if (se) { console.error('insert session:', se); continue }
      if (s.groups.length > 0) {
        const gRows = groupRows(s, s.id)
            const { error: ge } = await supabase.from('range_groups').insert(gRows)
        if (ge) console.error('insert groups:', ge)
      }
    }

    // Updates
    for (const s of next.filter(s => prevIds.has(s.id))) {
      const old = prev.find(p => p.id === s.id)!
      const sRow = sessionRow(s, user.id)
      const oldRow = sessionRow(old, user.id)
      const sessionChanged = JSON.stringify(sRow) !== JSON.stringify(oldRow)
      const groupsChanged = JSON.stringify(groupRows(s, s.id)) !== JSON.stringify(groupRows(old, s.id))

      if (sessionChanged) {
        const { error } = await supabase.from('range_sessions').update(sRow).eq('id', s.id)
        if (error) console.error('update session:', error)
      }
      if (groupsChanged) {
        await supabase.from('range_groups').delete().eq('session_id', s.id)
        if (s.groups.length > 0) {
          const { error } = await supabase.from('range_groups').insert(groupRows(s, s.id))
          if (error) console.error('update groups:', error)
        }
      }
    }

    setSessions(next)
  }, [user])  // NOTE: no sessions in deps — uses sessionsRef to avoid stale closure

  return [sessions, setSessionsWrapper, loading] as const
}

// ── Exported hooks ────────────────────────────────────────────────────────────

export function useRifles() {
  const { user } = useAuth()
  const [rifles, setRifles] = useState<Rifle[]>([])
  const riflesRef = useRef<Rifle[]>([])
  riflesRef.current = rifles
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!user) { setRifles([]); setLoading(false); return }
    setLoading(true)
    const { data, error } = await supabase
      .from('rifles')
      .select('*, rifle_barrels(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (error) console.error('fetch rifles:', error)
    if (data) setRifles(data.map(toRifle))
    setLoading(false)
  }, [user])

  useEffect(() => { fetch() }, [fetch])

  const setRiflesWrapper = useCallback(async (value: Rifle[] | ((prev: Rifle[]) => Rifle[])) => {
    if (!user) return
    const prev = riflesRef.current
    const next = typeof value === 'function' ? value(prev) : value

    const prevIds = new Set(prev.map(r => r.id))
    const nextIds = new Set(next.map(r => r.id))

    // Deletions
    for (const r of prev.filter(r => !nextIds.has(r.id))) {
      await supabase.from('rifle_barrels').delete().eq('rifle_id', r.id)
      const { error } = await supabase.from('rifles').delete().eq('id', r.id)
      if (error) console.error('delete rifle:', error)
    }

    // Additions
    for (const r of next.filter(r => !prevIds.has(r.id))) {
      const row = { id: r.id, ...fromRifle(r, user.id) }
      const { error } = await supabase.from('rifles').insert(row)
      if (error) { console.error('insert rifle:', error); continue }
      // Sync barrels
      for (const b of r.barrels ?? []) {
        const bRow = fromBarrel(b, r.id, user.id)
        const { error: be } = await supabase.from('rifle_barrels').insert(bRow)
        if (be) console.error('insert barrel:', be)
      }
    }

    // Updates
    for (const r of next.filter(r => prevIds.has(r.id))) {
      const old = prev.find(p => p.id === r.id)!
      const rRow = fromRifle(r, user.id)
      const oldRow = fromRifle(old, user.id)
      if (JSON.stringify(rRow) !== JSON.stringify(oldRow)) {
        const { error } = await supabase.from('rifles').update(rRow).eq('id', r.id)
        if (error) console.error('update rifle:', error)
      }
      // Sync barrels: diff by id
      const prevBarrels = old.barrels ?? []
      const nextBarrels = r.barrels ?? []
      const prevBIds = new Set(prevBarrels.map(b => b.id))
      const nextBIds = new Set(nextBarrels.map(b => b.id))
      for (const b of nextBarrels.filter(b => !prevBIds.has(b.id))) {
        const { error } = await supabase.from('rifle_barrels').insert(fromBarrel(b, r.id, user.id))
        if (error) console.error('insert barrel:', error)
      }
      for (const b of prevBarrels.filter(b => !nextBIds.has(b.id))) {
        const { error } = await supabase.from('rifle_barrels').delete().eq('id', b.id)
        if (error) console.error('delete barrel:', error)
      }
      for (const b of nextBarrels.filter(b => prevBIds.has(b.id))) {
        const oldB = prevBarrels.find(pb => pb.id === b.id)!
        const bRow = fromBarrel(b, r.id, user.id)
        const oldBRow = fromBarrel(oldB, r.id, user.id)
        if (JSON.stringify(bRow) !== JSON.stringify(oldBRow)) {
          const { error } = await supabase.from('rifle_barrels').update(bRow).eq('id', b.id)
          if (error) console.error('update barrel:', error)
        }
      }
    }

    setRifles(next)
  }, [user])

  return [rifles, setRiflesWrapper, loading] as const
}
export function useLoads()        { return useTable<Load>       ('loads',        toLoad,        fromLoad)                     }
export function useGear()         { return useTable<GearItem>   ('gear',         toGear,        fromGear)                     }
export function useAccessories()  { return useTable<Accessory>  ('accessories',  toAccessory,   fromAccessory)                }
export function useGlass()        { return useTable<Glass>      ('glass',        toGlass,       fromGlass)                    }
export function useMatches()      { return useTable<MatchEvent> ('match_events', toMatch,       fromMatch, 'date')            }
export function useTorqueSpecs()  { return useTable<TorqueSpec> ('torque_specs', toTorqueSpec,  fromTorqueSpec)               }
export { useSessions }

// ── CleaningEntry ─────────────────────────────────────────────────────────────

export interface CleaningEntry {
  id: string;
  userId: string;
  rifleId: string;
  date: string;
  roundsSinceLast: string;
  notes: string;
  createdAt: string;
}

function toCleaningEntry(r: any): CleaningEntry {
  return {
    id: r.id,
    userId: r.user_id,
    rifleId: r.rifle_id,
    date: r.date,
    roundsSinceLast: r.rounds_since_last || '',
    notes: r.notes || '',
    createdAt: r.created_at,
  }
}
function fromCleaningEntry(e: Partial<CleaningEntry>, userId: string) {
  return {
    user_id: userId,
    rifle_id: e.rifleId,
    date: e.date,
    rounds_since_last: e.roundsSinceLast || null,
    notes: e.notes || null,
  }
}
export function useCleaningLog() { return useTable<CleaningEntry>('cleaning_log', toCleaningEntry, fromCleaningEntry, 'date') }

// ── ChecklistItem (persisted) ─────────────────────────────────────────────────

export interface PersistedChecklistItem {
  id: string;
  userId: string;
  kind: string;
  text: string;
  checked: boolean;
  position: number;
  createdAt: string;
}

function toChecklistItem(r: any): PersistedChecklistItem {
  return {
    id: r.id,
    userId: r.user_id,
    kind: r.kind,
    text: r.text,
    checked: r.checked ?? false,
    position: r.position ?? 0,
    createdAt: r.created_at,
  }
}
function fromChecklistItem(i: Partial<PersistedChecklistItem>, userId: string) {
  return {
    user_id: userId,
    kind: i.kind,
    text: i.text,
    checked: i.checked ?? false,
    position: i.position ?? 0,
  }
}
export function useChecklistItems() { return useTable<PersistedChecklistItem>('checklist_items', toChecklistItem, fromChecklistItem, 'position') }

// ── DopeCard ──────────────────────────────────────────────────────────────────

export interface PersistedDopeCard {
  id: string;
  userId: string;
  rifleId: string;
  unit: 'MOA' | 'MIL';
  windSpeeds: number[];
  rows: Array<{ distance: number; elevation: string; windage: string[] }>;
  bullet: string;
  powderCharge: string;
  gunNumber: string;
  createdAt: string;
}

function toDopeCard(r: any): PersistedDopeCard {
  return {
    id: r.id,
    userId: r.user_id,
    rifleId: r.rifle_id,
    unit: r.unit || 'MOA',
    windSpeeds: r.wind_speeds || [5, 10, 15, 20],
    rows: r.rows || [],
    bullet: r.bullet || '',
    powderCharge: r.powder_charge || '',
    gunNumber: r.gun_number || '',
    createdAt: r.created_at,
  }
}
function fromDopeCard(c: Partial<PersistedDopeCard>, userId: string) {
  return {
    user_id: userId,
    rifle_id: c.rifleId,
    unit: c.unit || 'MOA',
    wind_speeds: c.windSpeeds || [5, 10, 15, 20],
    rows: c.rows || [],
    bullet: c.bullet || null,
    powder_charge: c.powderCharge || null,
    gun_number: c.gunNumber || null,
  }
}
export function useDopeCards() { return useTable<PersistedDopeCard>('dope_cards', toDopeCard, fromDopeCard) }

// ── SavedDopeCard ─────────────────────────────────────────────────────────────

export interface PersistedSavedDopeCard {
  id: string;
  userId: string;
  rifleId: string;
  name: string;
  savedAt: string;
  card: PersistedDopeCard;
  createdAt: string;
}

function toSavedDopeCard(r: any): PersistedSavedDopeCard {
  return {
    id: r.id,
    userId: r.user_id,
    rifleId: r.rifle_id,
    name: r.name,
    savedAt: r.saved_at,
    card: r.card,
    createdAt: r.created_at,
  }
}
function fromSavedDopeCard(s: Partial<PersistedSavedDopeCard>, userId: string) {
  return {
    user_id: userId,
    rifle_id: s.rifleId,
    name: s.name,
    saved_at: s.savedAt,
    card: s.card,
  }
}
export function useSavedDopeCards() { return useTable<PersistedSavedDopeCard>('saved_dope_cards', toSavedDopeCard, fromSavedDopeCard, 'saved_at') }

// ── AmmoItem ──────────────────────────────────────────────────────────────────
// Re-exported types live in AmmoInventory.tsx; we import them here only for
// the hook so App.tsx can use a single import source.
// NOTE: AmmoItem is a discriminated union — we store/retrieve the full object
// as-is using a "data" jsonb column, plus a few indexed columns for queries.
// If your ammo_inventory table uses flat columns instead, adjust to/from below.

import type { AmmoItem } from '../components/AmmoInventory'

function toAmmoItem(r: any): AmmoItem {
  if (r.type === 'factory') {
    return {
      id: r.id,
      type: 'factory',
      brand: r.brand ?? '',
      name: r.name ?? '',
      caliber: r.caliber ?? '',
      bulletWeight: r.bullet_weight ?? '',
      bulletType: r.bullet_type ?? '',
      lot: r.lot ?? '',
      quantity: r.quantity ?? r.starting_quantity ?? 0,
      startingQuantity: r.starting_quantity ?? undefined,
      pricePerRound: r.price_per_round ?? '',
      notes: r.notes ?? '',
      lowThreshold: r.low_threshold ?? undefined,
      archived: r.archived ?? false,
      transactions: r.transactions ?? [],
      createdAt: r.created_at,
    } as any
  }
  // handload
  return {
    id: r.id,
    type: 'handload',
    loadId: r.load_id ?? '',
    quantity: r.quantity ?? r.starting_quantity ?? 0,
    startingQuantity: r.starting_quantity ?? undefined,
    dateLoaded: r.date_loaded ?? '',
    lot: r.lot ?? '',
    notes: r.notes ?? '',
    lowThreshold: r.low_threshold ?? undefined,
    archived: r.archived ?? false,
    transactions: r.transactions ?? [],
    createdAt: r.created_at,
  } as any
}

function fromAmmoItem(a: Partial<AmmoItem>, userId: string): any {
  const f = a as any
  const base = {
    user_id: userId,
    type: a.type,
    lot: f.lot ?? null,
    notes: f.notes ?? null,
    quantity: f.quantity ?? 0,
    starting_quantity: f.startingQuantity ?? f.quantity ?? 0,
    low_threshold: f.lowThreshold ?? null,
    archived: f.archived ?? false,
    transactions: f.transactions ?? [],
  }
  if (a.type === 'factory') {
    return {
      ...base,
      brand: f.brand ?? null,
      name: f.name ?? null,
      caliber: f.caliber ?? null,
      bullet_weight: f.bulletWeight ?? null,
      bullet_type: f.bulletType ?? null,
      price_per_round: f.pricePerRound ?? null,
    }
  }
  // handload
  return {
    ...base,
    load_id: f.loadId ?? null,
    date_loaded: f.dateLoaded ?? null,
  }
}

export function useAmmo() { return useTable<AmmoItem>('ammo_inventory', toAmmoItem, fromAmmoItem) }
