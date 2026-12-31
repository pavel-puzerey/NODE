// Pure calculations for the Match Statistics module (no React, no Supabase).

export interface StageResult {
  id: string
  name: string
  type: string
  targets: number            // shots / targets available
  hits: number               // impacts
  timeSec: number | null
  limitSec: number | null
  noShots?: number           // shots not fired (Impact Scoring "No-Shots")
}

export interface MatchStatRecord {
  id: string
  matchId: string            // id of the Match Calendar event
  matchName: string          // snapshot, used only if the calendar event was deleted
  matchDate: string
  rifleId: string
  placing: number | null
  competitors: number | null
  miles: number | null       // round-trip miles
  entryFee: number | null
  notes: string
  winnerHitPct: number | null // the match winner's hit %, for the gap to first place
  stages: StageResult[]
}

export interface MatchRow {
  id: string                 // calendar match id (or record id when the calendar event is gone)
  record: MatchStatRecord | null
  name: string
  date: string
  season: string
  location: string
  division: string
  rifleId: string
  placing: number | null
  competitors: number | null
  miles: number | null
  entryFee: number | null
  stages: StageResult[]
  targets: number
  hits: number
  misses: number             // fired and missed
  noShots: number            // not fired
  shotsFired: number
  winnerHitPct: number | null
  gapToWinner: number | null // percentage points behind (negative) the winner
  hitPct: number | null
  finishPct: number | null   // 100 = won, 0 = last
  topPct: number | null      // "top X%" (placing / competitors)
  hasStages: boolean
  inCalendar: boolean
}

const num = (v: any): number | null => (v === null || v === undefined || v === '' || isNaN(Number(v)) ? null : Number(v))

/** Calendar events plus saved results, merged into one row per match. */
export function buildRows(calendar: any[], records: MatchStatRecord[]): MatchRow[] {
  const byMatch = new Map(records.map(r => [r.matchId, r]))
  const seen = new Set<string>()
  const rows: MatchRow[] = []

  const make = (m: any | null, rec: MatchStatRecord | null): MatchRow | null => {
    const stages = rec?.stages ?? []
    const hasStages = stages.length > 0
    const calRounds = num(m?.rounds) ?? 0
    const calImpacts = num(m?.impacts) ?? 0
    if (!rec && !(calRounds > 0)) return null
    const targets = hasStages ? stages.reduce((s, x) => s + (x.targets || 0), 0) : calRounds
    const hits = hasStages ? stages.reduce((s, x) => s + (x.hits || 0), 0) : Math.min(calImpacts, calRounds || calImpacts)
    const noShots = hasStages ? stages.reduce((s, x) => s + (x.noShots || 0), 0) : 0
    const date = m?.date ?? rec?.matchDate ?? ''
    const placing = rec?.placing ?? null
    const competitors = rec?.competitors ?? null
    const finishPct = placing && competitors && competitors > 1 ? ((competitors - placing) / (competitors - 1)) * 100 : placing && competitors === 1 ? 100 : null
    return {
      id: m?.id ?? rec!.matchId, record: rec, name: m?.name ?? rec?.matchName ?? 'Match', date, season: date.slice(0, 4),
      location: m?.location ?? '', division: m?.division ?? '', rifleId: rec?.rifleId ?? '',
      placing, competitors, miles: rec?.miles ?? null, entryFee: rec?.entryFee ?? null,
      stages, targets, hits, noShots, shotsFired: Math.max(0, targets - noShots), misses: Math.max(0, targets - noShots - hits),
      winnerHitPct: rec?.winnerHitPct ?? null,
      gapToWinner: targets > 0 && rec?.winnerHitPct != null ? (hits / targets) * 100 - rec.winnerHitPct : null,
      hitPct: targets > 0 ? (hits / targets) * 100 : null,
      finishPct, topPct: placing && competitors ? (placing / competitors) * 100 : null,
      hasStages, inCalendar: !!m,
    }
  }

  for (const m of calendar) {
    const row = make(m, byMatch.get(m.id) ?? null)
    seen.add(m.id)
    if (row) rows.push(row)
  }
  for (const rec of records) {
    if (seen.has(rec.matchId)) continue
    const row = make(null, rec)
    if (row) rows.push(row)
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date))
}

export function seasonsOf(rows: MatchRow[], currentYear = String(new Date().getFullYear())): string[] {
  const s = new Set(rows.map(r => r.season).filter(Boolean))
  s.add(currentYear)
  return [...s].sort((a, b) => b.localeCompare(a))
}

export interface Summary {
  matches: number; stages: number; targets: number; hits: number; misses: number; noShots: number; shotsFired: number
  hitPct: number | null; firedHitPct: number | null; avgGap: number | null
  cleanStages: number; bestFinish: number | null; avgFinishPct: number | null
  miles: number; milesMatches: number; longestTrip: number | null; fees: number
}

export function summarize(rows: MatchRow[]): Summary {
  const stages = rows.flatMap(r => r.stages)
  const targets = rows.reduce((s, r) => s + r.targets, 0)
  const hits = rows.reduce((s, r) => s + r.hits, 0)
  const placed = rows.filter(r => r.placing)
  const fin = rows.filter(r => r.finishPct !== null)
  const trips = rows.filter(r => r.miles)
  const noShots = rows.reduce((s, r) => s + r.noShots, 0)
  const gaps = rows.filter(r => r.gapToWinner !== null)
  const fired = Math.max(0, targets - noShots)
  return {
    matches: rows.length, stages: stages.length, targets, hits, noShots, shotsFired: fired, misses: Math.max(0, fired - hits),
    hitPct: targets > 0 ? (hits / targets) * 100 : null, firedHitPct: fired > 0 ? (hits / fired) * 100 : null,
    avgGap: gaps.length ? gaps.reduce((s, r) => s + r.gapToWinner!, 0) / gaps.length : null,
    cleanStages: stages.filter(s => s.targets > 0 && s.hits >= s.targets).length,
    bestFinish: placed.length ? Math.min(...placed.map(r => r.placing!)) : null,
    avgFinishPct: fin.length ? fin.reduce((s, r) => s + r.finishPct!, 0) / fin.length : null,
    miles: trips.reduce((s, r) => s + (r.miles || 0), 0), milesMatches: trips.length,
    longestTrip: trips.length ? Math.max(...trips.map(r => r.miles!)) : null,
    fees: rows.reduce((s, r) => s + (r.entryFee || 0), 0),
  }
}

export interface TypeStat { type: string; stages: number; targets: number; hits: number; misses: number; hitPct: number; avgTime: number | null }

export function byStageType(rows: MatchRow[]): TypeStat[] {
  const map = new Map<string, { label: string; stages: number; targets: number; hits: number; t: number[] }>()
  for (const st of rows.flatMap(r => r.stages)) {
    const label = normalizeStageType(st.type)
    if (!label) continue               // only categorized stages are compared
    const key = label.toLowerCase()
    const e = map.get(key) ?? { label, stages: 0, targets: 0, hits: 0, t: [] }
    e.stages++; e.targets += st.targets || 0; e.hits += st.hits || 0
    if (st.timeSec) e.t.push(st.timeSec)
    map.set(key, e)
  }
  return [...map.values()].filter(e => e.targets > 0).map(e => ({
    type: e.label, stages: e.stages, targets: e.targets, hits: e.hits, misses: e.targets - e.hits,
    hitPct: (e.hits / e.targets) * 100, avgTime: e.t.length ? e.t.reduce((a, b) => a + b, 0) / e.t.length : null,
  })).sort((a, b) => b.hitPct - a.hitPct || b.stages - a.stages)
}

/** Best and worst stage types. Types with 2+ stages are preferred; falls back to all types if fewer than two qualify. */
export function bestWorst(types: TypeStat[]): { best: TypeStat | null; worst: TypeStat | null; minStages: number } {
  const solid = types.filter(t => t.stages >= 2)
  const pool = solid.length >= 2 ? solid : types
  if (!pool.length) return { best: null, worst: null, minStages: 1 }
  const sorted = [...pool].sort((a, b) => b.hitPct - a.hitPct || b.stages - a.stages)
  return { best: sorted[0], worst: pool.length > 1 ? sorted[sorted.length - 1] : null, minStages: solid.length >= 2 ? 2 : 1 }
}

/** How many stages ended with exactly N hits. */
export function hitsHistogram(rows: MatchRow[]): { hits: number; stages: number }[] {
  const st = rows.flatMap(r => r.stages)
  if (!st.length) return []
  const max = Math.max(...st.map(s => s.hits || 0))
  const out = Array.from({ length: max + 1 }, (_, h) => ({ hits: h, stages: 0 }))
  st.forEach(s => { out[Math.max(0, Math.round(s.hits || 0))].stages++ })
  return out
}

/** Mean and median hits per stage across the selection. */
export function hitsDistribution(rows: MatchRow[]): { mean: number; median: number } | null {
  const v = rows.flatMap(r => r.stages).map(s => s.hits || 0).sort((a, b) => a - b)
  if (!v.length) return null
  const mid = Math.floor(v.length / 2)
  return { mean: v.reduce((a, b) => a + b, 0) / v.length, median: v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2 }
}

export interface TimeStats { count: number; avg: number; median: number; fastest: number; slowest: number; total: number; avgUsedPct: number | null }

export function timeStats(rows: MatchRow[]): TimeStats | null {
  const st = rows.flatMap(r => r.stages).filter(s => s.timeSec && s.timeSec > 0)
  if (!st.length) return null
  const t = st.map(s => s.timeSec!).sort((a, b) => a - b)
  const mid = Math.floor(t.length / 2)
  const used = st.filter(s => s.limitSec && s.limitSec > 0).map(s => (s.timeSec! / s.limitSec!) * 100)
  return {
    count: t.length, avg: t.reduce((a, b) => a + b, 0) / t.length,
    median: t.length % 2 ? t[mid] : (t[mid - 1] + t[mid]) / 2,
    fastest: t[0], slowest: t[t.length - 1], total: t.reduce((a, b) => a + b, 0),
    avgUsedPct: used.length ? used.reduce((a, b) => a + b, 0) / used.length : null,
  }
}

export function topFinishes(rows: MatchRow[], mode: 'place' | 'pct', n: number): MatchRow[] {
  return rows.filter(r => (mode === 'place' ? r.placing !== null && r.placing <= n : r.topPct !== null && r.topPct <= n))
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function bySeason(allRows: MatchRow[]) {
  return seasonsOf(allRows).map(season => {
    const rows = allRows.filter(r => r.season === season)
    return { season, ...summarize(rows) }
  }).filter(s => s.matches > 0)
}

export const fmtPct = (v: number | null, d = 1) => (v === null ? '—' : `${v.toFixed(d)}%`)
export const fmtNum = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 0 })
export function fmtTime(sec: number | null): string {
  if (sec === null || sec === undefined) return '—'
  if (sec < 60) return `${sec.toFixed(1)}s`
  const m = Math.floor(sec / 60), s = Math.round(sec - m * 60)
  return s === 60 ? `${m + 1}:00` : `${m}:${String(s).padStart(2, '0')}`
}
export const STAGE_TYPES = [
  'PRS Barricade', 'Skills Stage', 'Tank Trap', 'Cattle Gate', 'Ladder', 'Rooftop', 'Tires', 'Rocks', 'Barrel/Drum', 'Spool',
  'Concrete Blocks', 'Tree-Type', 'Logs', 'A-Frame', 'Fence Posts', 'Rope/Chain', 'Vehicle', 'Ports/Windows', 'Slots/Narrow Openings',
  'Tripod', 'Prone', 'Kneeling', 'Standing / Off-hand', 'Mover', 'Positional', 'Unknown', 'Other',
]

// Older saved results used shorter names; they map onto the current list so they still group together.
const TYPE_ALIASES: Record<string, string> = {
  'barricade': 'PRS Barricade', 'skills': 'Skills Stage', 'rock': 'Rocks', 'tire': 'Tires', 'barrel': 'Barrel/Drum', 'drum': 'Barrel/Drum',
  'tree': 'Tree-Type', 'log': 'Logs', 'window': 'Ports/Windows', 'windows': 'Ports/Windows', 'port': 'Ports/Windows', 'ports': 'Ports/Windows',
}
/** Canonical stage type: matches the list case-insensitively and upgrades older names; custom types pass through. */
export function normalizeStageType(v: string): string {
  const x = (v || '').trim(); if (!x) return ''
  const k = x.toLowerCase()
  return STAGE_TYPES.find(s => s.toLowerCase() === k) ?? TYPE_ALIASES[k] ?? x
}

// ── Impact Scoring "Shooter Report" import ──────────────────────────────────
// The parser anchors on the one thing every report shares, the score columns of each stage row
// ("hits/targets  shooter %  top score %  no-shots"), and treats whatever text sits before them as the stage
// name. Stage names can be anything: "STAGE 1", "1-Posts", "Stage 7 “Spools”", "Tree", a bare number or nothing.
export interface ParsedReport {
  matchName: string; date: string; placing: number | null; competitors: number | null
  winnerHitPct: number | null; rifleName: string
  stages: { name: string; targets: number; hits: number; noShots: number }[]
  warnings: string[]
  missing: string[]          // parts of the report that could not be found
}
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** Best-guess stage type from the stage name; blank when unsure. */
export function guessStageType(name: string): string {
  const n = name.toLowerCase()
  const rules: [RegExp, string][] = [
    [/a-?\s?frame/, 'A-Frame'], [/tank\s?trap/, 'Tank Trap'], [/roof/, 'Rooftop'], [/prone/, 'Prone'], [/tripod/, 'Tripod'],
    [/cattle|gate/, 'Cattle Gate'], [/barricade/, 'PRS Barricade'], [/\brocks?\b/, 'Rocks'], [/\btires?\b/, 'Tires'], [/ladder/, 'Ladder'],
    [/\bskills?\b/, 'Skills Stage'], [/barrel|\bdrums?\b/, 'Barrel/Drum'], [/spool/, 'Spool'], [/concrete|\bblocks?\b/, 'Concrete Blocks'],
    [/\btrees?\b/, 'Tree-Type'], [/\blogs?\b/, 'Logs'], [/fence|\bposts?\b/, 'Fence Posts'], [/rope|chain/, 'Rope/Chain'],
    [/kneel/, 'Kneeling'], [/vehicle|truck/, 'Vehicle'], [/\bports?\b|window/, 'Ports/Windows'], [/slot|narrow|opening/, 'Slots/Narrow Openings'],
  ]
  return rules.find(([re]) => re.test(n))?.[1] ?? ''
}

const squash = (v: string) => v.replace(/[\u00a0\u2000-\u200b\u202f]/g, ' ').replace(/\s+/g, ' ').trim()
const cleanName = (v: string) => squash(v.replace(/[\u201c\u201d\u201e\u201f"]/g, ' ').replace(/[\u2018\u2019]/g, "'"))

/** Reads the text of an Impact Scoring shooter report. Returns null if nothing in it looks like one. */
export function parseImpactReport(raw: string): ParsedReport | null {
  const t = squash(raw)
  const warnings: string[] = [], missing: string[] = []

  // Match name and date: "Shooter Report <name> (Aug 1, 2026 4:00 AM PT)"
  let matchName = '', date = ''
  const dm = t.match(/\(\s*([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})[^)]*\)/)
  const iso = dm ? null : t.match(/\(\s*(\d{4})-(\d{2})-(\d{2})[^)]*\)/)
  let dateIdx = -1
  if (dm) {
    dateIdx = dm.index ?? -1
    const mi = MONTHS.indexOf(dm[1].slice(0, 3).toLowerCase())
    if (mi >= 0) date = `${dm[3]}-${String(mi + 1).padStart(2, '0')}-${dm[2].padStart(2, '0')}`
  } else if (iso) { dateIdx = iso.index ?? -1; date = `${iso[1]}-${iso[2]}-${iso[3]}` }
  const sr = t.match(/Shooter Report/i)
  if (dateIdx >= 0 && sr && (sr.index ?? 0) + sr[0].length <= dateIdx) matchName = cleanName(t.slice((sr.index ?? 0) + sr[0].length, dateIdx))
  if (!date) missing.push('match date')

  // Placement and winner
  const pl = t.match(/(?:Overall\s+)?(?:Placement|Place|Rank)\s*:?\s*#?(\d+)\s*(?:st|nd|rd|th)?\s*(?:out of|of|\/)\s*(\d+)/i)
  if (!pl) missing.push('placing')
  const wv = t.match(/vs\.?\s*Winner\s*:?\s*([\d.]+)\s*%\s*vs\.?\s*([\d.]+)\s*%/i)

  // Stage rows
  let sect = t
  const secStart = t.search(/Per-?\s?Stage\s+Breakdown|Stage\s+Score\s+Shooter/i)
  if (secStart >= 0) sect = t.slice(secStart)
  const secEnd = sect.search(/\b\d\.\s*Rifles\b|Rifle\s+Bullet\s+Count/i)
  const rifleSect = secEnd >= 0 ? sect.slice(secEnd) : ''
  if (secEnd >= 0) sect = sect.slice(0, secEnd)
  const hasNoShots = /No-?\s?Shots/i.test(sect.slice(0, 400))
  const pct = '(?:\\s*\\(?[\\d.]+\\s*%\\)?)'
  const scoreRe = new RegExp(`(\\d+)\\s*\\/\\s*(\\d+)${pct}{${hasNoShots ? 1 : 0},2}${hasNoShots ? '\\s+(\\d+)(?=\\s|$)' : ''}`, 'g')

  const stages: ParsedReport['stages'] = []
  let prev = 0
  let m: RegExpExecArray | null
  while ((m = scoreRe.exec(sect))) {
    let name = cleanName(sect.slice(prev, m.index).replace(/^.*(?:No-?\s?Shots|Top\s+Score\s*%|Shooter\s*%)/i, ''))
    if (!name || /^\d{1,3}$/.test(name)) name = `Stage ${name || stages.length + 1}`
    stages.push({ name, hits: Number(m[1]), targets: Number(m[2]), noShots: hasNoShots ? Number(m[3]) : 0 })
    prev = m.index + m[0].length
  }
  if (!stages.length) missing.push('stage rows')

  // Rifle: the one used at the match, otherwise the first listed
  let rifleName = ''
  const rr = rifleSect.match(/Used\s+At\s+This\s+Match\s+(.+)/i)
  if (rr) {
    const rows = [...rr[1].matchAll(/(.+?)\s+(\d+)\s+(?:Centerfire|Rimfire|Airgun|Other|[A-Za-z]+fire)\s+(Yes|No)/gi)]
    rifleName = cleanName((rows.find(x => /yes/i.test(x[3])) ?? rows[0])?.[1] ?? '')
  }

  // Cross-check the stage rows against the totals printed in the summary
  const tot = t.match(/Total Score\s*&\s*Hit\s*%\s*:?\s*(\d+)\s*\/\s*(\d+)/i)
  if (tot && stages.length) {
    const sh = stages.reduce((a, x) => a + x.hits, 0), st = stages.reduce((a, x) => a + x.targets, 0)
    if (Number(tot[1]) !== sh || Number(tot[2]) !== st) warnings.push(`Stage rows add up to ${sh}/${st} but the report total is ${tot[1]}/${tot[2]}. Check the stages.`)
  }
  const ns = t.match(/Total No-?\s?Shots\s*:?\s*(\d+)/i)
  if (ns && stages.length && hasNoShots && Number(ns[1]) !== stages.reduce((a, x) => a + x.noShots, 0)) warnings.push(`Not-fired shots in the stage rows do not match the report total of ${ns[1]}.`)

  if (!stages.length && !pl && !date && !matchName) return null
  return {
    matchName, date, placing: pl ? Number(pl[1]) : null, competitors: pl ? Number(pl[2]) : null,
    winnerHitPct: wv ? Number(wv[2]) : null, rifleName, stages, warnings, missing,
  }
}
