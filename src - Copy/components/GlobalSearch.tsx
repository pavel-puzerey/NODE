import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, CornerDownLeft } from 'lucide-react';
import { DRILL_LIBRARY } from '../data/drillLibrary';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SearchModule {
  id: string;
  label: string;
  icon?: React.ElementType;
}

interface Entry { key: string; title: string; subtitle: string; hay: string }
export interface SearchSource { tab: string; entries: Entry[] }

type Row =
  | { kind: 'module'; key: string; tab: string; label: string; group: string }
  | { kind: 'item';   key: string; tab: string; title: string; subtitle: string }
  | { kind: 'more';   key: string; tab: string; count: number };

// ── Module keywords (so "rifles", "optic", "scope", "ammo" etc. find the module) ──

const MODULE_KEYWORDS: Record<string, string> = {
  rifles:          'rifle rifles inventory firearm gun barrel barrels',
  glass:           'optic optics scope scopes glass binocular binoculars rangefinder spotting',
  accessories:     'accessory accessories bipod suppressor muzzle brake bag sling tripod',
  gear:            'reloading gear press die dies scale trickler annealer brass bullet powder primer equipment',
  ammo:            'ammo ammunition inventory rounds stock cartridges handload factory',
  torque:          'torque specs spec screws fasteners',
  dope:            'dope ballistic ballistics card cards wind elevation come-ups',
  range:           'range session sessions groups shooting log',
  calendar:        'match calendar matches events schedule upcoming',
  stats:           'match statistics stats season results hits misses impacts stages stage times placing finishes top finish miles traveled travel performance',
  drills:          'drill drills training par timer dry fire practice',
  loads:           'load loads recipe recipes reloading powder charge development',
  analysis:        'load analysis charts graphs plots velocity es sd',
  'brass-labeler': 'brass labeler labels label',
  cleaning:        'cleaning log clean maintenance',
  checklists:      'checklist checklists packing list',
  notebook:        'notebook notes note actions wish list todo',
  settings:        'data management backup export import settings',
  feedback:        'feedback submit report bug suggestion',
};

// ── Text helpers ──────────────────────────────────────────────────────────────

const SKIP_KEY = /(^id$|Id$|_id$|At$|_at$|^user|password|photo|image|picture|avatar|url)/i;

function flatten(v: any, out: string[], depth = 0): void {
  if (v == null || depth > 3) return;
  if (typeof v === 'string') { if (v && !v.startsWith('data:') && v.length < 4000) out.push(v); return; }
  if (typeof v === 'number') { out.push(String(v)); return; }
  if (Array.isArray(v)) { v.slice(0, 60).forEach(x => flatten(x, out, depth + 1)); return; }
  if (typeof v === 'object') {
    for (const [k, val] of Object.entries(v)) { if (!SKIP_KEY.test(k)) flatten(val, out, depth + 1); }
  }
}
function textOf(v: any, ...extra: (string | undefined | null)[]): string {
  const out: string[] = [];
  flatten(v, out);
  extra.forEach(e => { if (e) out.push(e); });
  return out.join(' ').replace(/[-_]/g, ' ').toLowerCase();
}
const j = (...parts: (string | number | undefined | null | false)[]) =>
  parts.filter(p => p !== undefined && p !== null && p !== false && String(p).trim() !== '').join(' · ');
const nm = (...parts: (string | number | undefined | null)[]) =>
  parts.filter(p => p !== undefined && p !== null && String(p).trim() !== '').join(' ');

const GLASS_TYPES: Record<string, string> = {
  'rifle-scope': 'Rifle scope', 'spotting-scope': 'Spotting scope', binoculars: 'Binoculars', rangefinder: 'Rangefinder',
};

// ── Build the searchable index from the app's data ────────────────────────────

export interface SearchData {
  rifles?: any[]; glass?: any[]; accessories?: any[]; gear?: any[]; loads?: any[]; ammo?: any[];
  sessions?: any[]; matches?: any[]; cleaning?: any[]; torque?: any[]; notebook?: any[];
  checklists?: any[]; dope?: any[]; customDrills?: any[];
}

export function buildSearchSources(d: SearchData): SearchSource[] {
  const rifles = d.rifles ?? [], glass = d.glass ?? [], accessories = d.accessories ?? [], gear = d.gear ?? [];
  const loads = d.loads ?? [], ammo = d.ammo ?? [], sessions = d.sessions ?? [], matches = d.matches ?? [];

  const gearById = new Map<string, any>(gear.map(g => [g.id, g]));
  const loadById = new Map<string, any>(loads.map(l => [l.id, l]));
  const rifleById = new Map<string, any>(rifles.map(r => [r.id, r]));

  const gearName = (id?: string) => { const g = id ? gearById.get(id) : undefined; return g ? nm(g.brand, g.model) : ''; };
  const rifleLabel = (r: any) => r
    ? (r.name || r.nickname || nm(r.caliber, r.barrelBrand, r.action) || 'Rifle')
    : '';
  const rifleName = (id?: string) => rifleLabel(id ? rifleById.get(id) : undefined);
  const loadLabel = (l: any) => l
    ? j(gearName(l.bulletId), l.powderId && nm(gearName(l.powderId), l.charge ? `${l.charge} gr` : ''))
    : '';
  const loadText = (l: any) => l
    ? nm(gearName(l.bulletId), gearName(l.powderId), gearName(l.primerId), gearName(l.caseId))
    : '';

  const src: SearchSource[] = [];
  // `kind` words are added to every entry so "rifles", "optic", "cleaning" etc. also list that module's items.
  const add = (tab: string, entries: Entry[], kind = '') =>
    src.push({ tab, entries: entries.map(e => ({ ...e, hay: `${e.hay} ${kind}` })) });

  add('rifles', rifles.map(r => ({
    key: `rifle-${r.id}`,
    title: rifleLabel(r),
    subtitle: j(r.caliber, r.action, r.chassis, r.barrelBrand && nm(r.barrelBrand, r.barrelLength ? `${r.barrelLength}"` : '')),
    hay: textOf(r),
  })), 'rifle rifles');

  add('glass', glass.map(g => ({
    key: `glass-${g.id}`,
    title: nm(g.brand, g.model) || 'Optic',
    subtitle: j(GLASS_TYPES[g.type] ?? g.type, g.magnification, g.reticle),
    hay: textOf(g, GLASS_TYPES[g.type]),
  })), 'optic optics scope glass');

  add('accessories', accessories.map(a => ({
    key: `acc-${a.id}`,
    title: nm(a.brand, a.model) || a.accessoryType || 'Accessory',
    subtitle: j(a.accessoryType, a.weight ? `${a.weight} oz` : ''),
    hay: textOf(a),
  })), 'accessory accessories');

  add('gear', gear.map(g => ({
    key: `gear-${g.id}`,
    title: nm(g.brand, g.model) || g.gearType || 'Gear',
    subtitle: j(g.gearType, g.lot && `Lot ${g.lot}`),
    hay: textOf(g),
  })), 'reloading gear equipment');

  add('ammo', ammo.map(a => {
    const l = a.type === 'handload' ? loadById.get(a.loadId) : undefined;
    return {
      key: `ammo-${a.id}`,
      title: a.type === 'handload' ? `Handload: ${loadLabel(l) || 'Unknown recipe'}` : nm(a.brand, a.name) || 'Factory ammo',
      subtitle: a.type === 'handload'
        ? j(a.lot && `Lot ${a.lot}`, a.dateLoaded)
        : j(a.caliber, a.bulletWeight && `${a.bulletWeight} gr`, a.lot && `Lot ${a.lot}`),
      hay: textOf(a, a.type, loadText(l)),
    };
  }), 'ammo ammunition');

  add('loads', loads.map(l => ({
    key: `load-${l.id}`,
    title: loadLabel(l) || 'Load recipe',
    subtitle: j(gearName(l.caseId), gearName(l.primerId), l.oal ? `OAL ${l.oal}` : ''),
    hay: textOf(l, loadText(l)),
  })), 'load loads recipe recipes');

  add('range', sessions.map(s => ({
    key: `session-${s.id}`,
    title: `Range session · ${String(s.sessionDate ?? '').slice(0, 10)}`,
    subtitle: j(rifleName(s.rifleId), loadLabel(loadById.get(s.loadId)), `${(s.groups ?? []).length} groups`),
    hay: textOf(s, rifleName(s.rifleId), loadText(loadById.get(s.loadId))),
  })), 'range session sessions');

  add('calendar', matches.map(m => ({
    key: `match-${m.id}`,
    title: m.name || 'Match',
    subtitle: j(m.date),
    hay: textOf(m),
  })), 'match matches event calendar');

  add('cleaning', (d.cleaning ?? []).map(c => ({
    key: `clean-${c.id}`,
    title: `Cleaning · ${rifleName(c.rifleId) || 'Rifle'}`,
    subtitle: j(c.date, c.roundsSinceLast && `${c.roundsSinceLast} rounds`),
    hay: textOf(c, rifleName(c.rifleId)),
  })), 'cleaning clean log');

  add('torque', (d.torque ?? []).map(t => ({
    key: `torque-${t.id}`,
    title: t.component || 'Torque spec',
    subtitle: j(rifleName(t.rifleId), t.torqueValue && nm(t.torqueValue, t.unit)),
    hay: textOf(t, rifleName(t.rifleId)),
  })), 'torque spec specs');

  add('dope', (d.dope ?? []).map(c => ({
    key: `dope-${c.id}`,
    title: `DOPE card · ${rifleName(c.rifleId) || 'Rifle'}`,
    subtitle: j(c.bullet, c.powderCharge, c.unit),
    hay: textOf({ bullet: c.bullet, powderCharge: c.powderCharge, gunNumber: c.gunNumber, unit: c.unit }, rifleName(c.rifleId)),
  })), 'dope card');

  // Drills: built-in library + the user's custom drills. Searched by name, category and summary only,
  // so incidental words in long procedures don't flood the results.
  const drills = [...DRILL_LIBRARY, ...(d.customDrills ?? [])] as any[];
  const drillEntries: Entry[] = drills.map(dr => ({
    key: `drill-${dr.id}`,
    title: dr.name,
    subtitle: j(dr.category, dr.difficulty),
    hay: textOf({ name: dr.name, category: dr.category, difficulty: dr.difficulty, summary: dr.summary }),
  }));

  add('notebook', (d.notebook ?? []).map(n => ({
    key: `note-${n.id}`,
    title: n.title || '(untitled)',
    subtitle: j(n.kind, String(n.body ?? '').slice(0, 70)),
    hay: textOf({ title: n.title, body: n.body, kind: n.kind, data: n.data }),
  })), 'notebook note notes');

  add('checklists', (d.checklists ?? []).map(c => ({
    key: `check-${c.id}`,
    title: c.text || 'Checklist item',
    subtitle: j(c.kind),
    hay: textOf({ text: c.text, kind: c.kind }),
  })), 'checklist checklists');

  // Drills last: they are the broadest and should not push personal data down the list.
  add('drills', drillEntries, 'drill drills training');
  return src;
}

// ── Matching ──────────────────────────────────────────────────────────────────

function tokenize(q: string): string[][] {
  // Each token → [raw, singular] so "rifles" also matches "rifle".
  return q.toLowerCase().split(/\s+/).filter(Boolean).map(t => {
    const alts = [t];
    if (t.length > 3 && t.endsWith('es')) alts.push(t.slice(0, -2));
    if (t.length > 3 && t.endsWith('s')) alts.push(t.slice(0, -1));
    return alts;
  });
}
const matchesAll = (hay: string, toks: string[][]) => toks.every(alts => alts.some(a => hay.includes(a)));

function Hl({ text, toks }: { text: string; toks: string[][] }) {
  const words = Array.from(new Set(toks.flat())).sort((a, b) => b.length - a.length);
  if (!words.length || !text) return <>{text}</>;
  const re = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig');
  return <>{text.split(re).map((p, i) => i % 2 === 1
    ? <mark key={i} style={{ background: 'transparent', color: '#fbbf24', fontWeight: 600 }}>{p}</mark>
    : <span key={i}>{p}</span>)}</>;
}

// ── Component ─────────────────────────────────────────────────────────────────

const MAX_PER_GROUP = 5;

export function GlobalSearch({ modules, sources, onNavigate, onOpen }: {
  modules: SearchModule[];
  sources: SearchSource[];
  onNavigate: (tabId: string) => void;
  onOpen?: () => void;
}) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const deskInput = useRef<HTMLInputElement>(null);
  const mobInput = useRef<HTMLInputElement>(null);
  const modById = useMemo(() => new Map(modules.map(m => [m.id, m])), [modules]);

  const toks = useMemo(() => tokenize(q), [q]);
  const hasQuery = toks.length > 0;

  const rows: Row[] = useMemo(() => {
    if (!hasQuery) return [];
    const out: Row[] = [];
    // Modules (by name or keyword)
    modules.forEach(m => {
      const hay = `${m.label} ${MODULE_KEYWORDS[m.id] ?? ''}`.toLowerCase();
      if (matchesAll(hay, toks)) out.push({ kind: 'module', key: `mod-${m.id}`, tab: m.id, label: m.label, group: 'Go to' });
    });
    // Data
    sources.forEach(s => {
      const hits = s.entries
        .filter(e => matchesAll(e.hay, toks))
        .map(e => ({ e, score: toks.reduce((n, alts) => n + (alts.some(a => e.title.toLowerCase().includes(a)) ? 2 : 1), 0) }))
        .sort((a, b) => b.score - a.score);
      hits.slice(0, MAX_PER_GROUP).forEach(({ e }) =>
        out.push({ kind: 'item', key: e.key, tab: s.tab, title: e.title, subtitle: e.subtitle }));
      if (hits.length > MAX_PER_GROUP)
        out.push({ kind: 'more', key: `more-${s.tab}`, tab: s.tab, count: hits.length - MAX_PER_GROUP });
    });
    return out;
  }, [hasQuery, toks, modules, sources]);

  useEffect(() => { setActive(0); }, [q]);

  // Let the host refresh module-local data each time the box is opened
  useEffect(() => { if (open) onOpen?.(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  // Shortcuts: "/" or Ctrl/Cmd+K focuses search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setOpen(true);
        const desktop = window.matchMedia('(min-width: 640px)').matches;
        setTimeout(() => (desktop ? deskInput : mobInput).current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const choose = (r: Row) => {
    onNavigate(r.tab);
    setOpen(false);
    setQ('');
    deskInput.current?.blur();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); (e.target as HTMLElement).blur(); return; }
    if (!rows.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => (a + 1) % rows.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => (a - 1 + rows.length) % rows.length); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(rows[active]); }
  };

  useEffect(() => {
    document.getElementById(`gs-row-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  // Render rows with group headings
  const results = (
    <div role="listbox" aria-label="Search results">
      {!hasQuery && (
        <p className="px-4 py-5 text-xs text-slate-400">
          Type to search rifles, optics, accessories, ammo, load recipes, sessions, drills, notes and more.
        </p>
      )}
      {hasQuery && rows.length === 0 && (
        <p className="px-4 py-5 text-sm text-slate-400">No results for “{q.trim()}”.</p>
      )}
      {rows.map((r, i) => {
        const prev = rows[i - 1];
        const groupKey = r.kind === 'module' ? 'Go to' : r.tab;
        const prevKey = !prev ? '' : prev.kind === 'module' ? 'Go to' : prev.tab;
        const heading = groupKey !== prevKey
          ? (r.kind === 'module' ? 'Go to' : (modById.get(r.tab)?.label ?? r.tab))
          : null;
        const Icon = modById.get(r.tab)?.icon;
        return (
          <div key={r.key}>
            {heading && (
              <p className="px-4 pt-3 pb-1 text-[10px] font-bold tracking-[0.18em] uppercase text-amber-600/80">{heading}</p>
            )}
            <button
              id={`gs-row-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(r)}
              className="w-full text-left px-4 py-2 flex items-center gap-3"
              style={{ background: i === active ? 'rgba(245,158,11,0.10)' : 'transparent' }}
            >
              {Icon && <Icon className="h-3.5 w-3.5 flex-shrink-0 text-slate-500" />}
              <span className="min-w-0 flex-1">
                {r.kind === 'module' && <span className="text-sm text-slate-100"><Hl text={r.label} toks={toks} /></span>}
                {r.kind === 'item' && (
                  <>
                    <span className="block text-sm text-slate-100 truncate"><Hl text={r.title} toks={toks} /></span>
                    {r.subtitle && <span className="block text-xs text-slate-400 truncate"><Hl text={r.subtitle} toks={toks} /></span>}
                  </>
                )}
                {r.kind === 'more' && (
                  <span className="text-xs text-amber-400">
                    {r.count} more in {modById.get(r.tab)?.label ?? r.tab}
                  </span>
                )}
              </span>
              {i === active && <CornerDownLeft className="h-3 w-3 text-slate-500 flex-shrink-0" />}
            </button>
          </div>
        );
      })}
    </div>
  );

  const panelStyle: React.CSSProperties = {
    backgroundColor: '#0d0d0d',
    border: '1px solid rgba(255,255,255,0.10)',
    boxShadow: '0 12px 32px rgba(0,0,0,0.55)',
  };

  return (
    <div ref={rootRef} className="flex-1 min-w-0 flex justify-end sm:justify-start sm:max-w-[15rem] sm:mx-4 sm:relative">
      {/* Desktop input */}
      <div className="hidden sm:block w-full relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
        <input
          ref={deskInput}
          value={q}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onInputKey}
          placeholder="Search NODE…"
          aria-label="Search NODE"
          autoComplete="off"
          className="w-full h-8 pl-8 pr-8 rounded-md text-[13px] text-slate-100 placeholder:text-slate-500 outline-none"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)' }}
        />
        {q ? (
          <button onClick={() => { setQ(''); deskInput.current?.focus(); }} aria-label="Clear search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-200">
            <X className="h-3 w-3" />
          </button>
        ) : (
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 border border-white/10 rounded px-1 pointer-events-none">/</kbd>
        )}
      </div>

      {/* Mobile trigger */}
      <button
        onClick={() => { setOpen(o => !o); setTimeout(() => mobInput.current?.focus(), 0); }}
        aria-label="Search"
        className="sm:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-200 hover:bg-white/[0.06]"
      >
        <Search className="h-4 w-4" />
      </button>

      {/* Results panel — desktop dropdown / mobile full-width sheet under the header */}
      {open && (
        <div
          className="absolute z-50 left-0 right-0 top-full sm:left-0 sm:right-auto sm:w-[26rem] sm:mt-1 sm:rounded-lg overflow-hidden"
          style={panelStyle}
        >
          <div className="sm:hidden p-2 border-b border-white/[0.08] relative">
            <Search className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 pointer-events-none" style={{ left: 18 }} />
            <input
              ref={mobInput}
              value={q}
              onChange={e => setQ(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="Search NODE…"
              aria-label="Search NODE"
              autoComplete="off"
              className="w-full h-10 pl-9 pr-9 rounded-md text-sm text-slate-100 placeholder:text-slate-500 outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)' }}
            />
            <button onClick={() => { setQ(''); setOpen(false); }} aria-label="Close search"
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-500">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="overflow-y-auto pb-2" style={{ maxHeight: '60vh' }}>{results}</div>
        </div>
      )}
    </div>
  );
}
