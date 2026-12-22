import React, { useMemo, useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import {
  Plus, Search, Star, ChevronDown, ChevronUp, Pencil, Trash2, X, Save,
  Crosshair, Clock, Target, MapPin, Package, Hash, Timer,
} from 'lucide-react';
import {
  DRILL_LIBRARY, DRILL_CATEGORIES, DRILL_DIFFICULTIES,
  Drill, DrillCategory, DrillDifficulty, CustomDrill,
} from '../data/drillLibrary';
import { useCustomDrills, useDrillFavorites } from '../hooks/useDrills';
import { generateId } from '../utils/id';
import { DrillTimer } from './DrillTimer';

// ─── helpers ──────────────────────────────────────────────────────────────────
const DIFFICULTY_STYLE: Record<DrillDifficulty, string> = {
  Beginner:     'text-green-400 border-green-700/60 bg-green-900/20',
  Intermediate: 'text-amber-400 border-amber-700/60 bg-amber-900/20',
  Advanced:     'text-red-400 border-red-700/60 bg-red-900/20',
};

const inputCls = 'bg-slate-950 border-slate-700 text-white h-9 text-sm';
const textareaCls = 'bg-slate-950 border border-slate-700 text-white text-sm rounded-md px-3 py-2 w-full focus:outline-none focus:border-amber-600 resize-y placeholder:text-slate-600';

type DisplayDrill = Drill & { custom?: boolean };

interface FormState {
  name: string;
  category: DrillCategory;
  difficulty: DrillDifficulty;
  summary: string;
  distance: string;
  rounds: string;
  timeLimit: string;
  position: string;
  equipment: string;   // comma separated
  setup: string;
  procedure: string;   // one step per line
  scoring: string;
  standard: string;
  tips: string;        // one tip per line
}

const EMPTY_FORM: FormState = {
  name: '', category: 'Fundamentals', difficulty: 'Beginner', summary: '', distance: '', rounds: '',
  timeLimit: '', position: '', equipment: '', setup: '', procedure: '', scoring: '', standard: '', tips: '',
};

const lines = (s: string) => s.split('\n').map(l => l.trim()).filter(Boolean);
const commas = (s: string) => s.split(',').map(l => l.trim()).filter(Boolean);

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{title}</p>
      <div className="text-sm text-slate-300 leading-relaxed">{children}</div>
    </div>
  );
}

function Chip({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5">
      <Icon className="w-3 h-3 text-amber-500 flex-shrink-0" />{children}
    </span>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export function DrillCenter() {
  const { drills: customDrills, loading, saveDrill, deleteDrill } = useCustomDrills();
  const { favorites, toggleFavorite } = useDrillFavorites();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | DrillCategory>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DrillDifficulty>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [customOnly, setCustomOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [timer, setTimer] = useState<{ open: boolean; name?: string; par?: number }>({ open: false });

  // pull a likely par time (seconds) from text such as "90 s par"
  const parseSeconds = (t: string) => {
    const m = t.match(/(\d+)\s*(?:s\b|sec)/i);
    return m ? Number(m[1]) : undefined;
  };

  const allDrills: DisplayDrill[] = useMemo(
    () => [...customDrills.map(d => ({ ...d, custom: true })), ...DRILL_LIBRARY],
    [customDrills]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDrills.filter(d => {
      if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
      if (difficultyFilter !== 'All' && d.difficulty !== difficultyFilter) return false;
      if (favoritesOnly && !favorites.has(d.id)) return false;
      if (customOnly && !d.custom) return false;
      if (!q) return true;
      const haystack = [
        d.name, d.summary, d.category, d.position, d.distance, d.setup, d.scoring,
        ...d.equipment, ...d.procedure, ...d.tips,
      ].join(' ').toLowerCase();
      return haystack.includes(q);
    });
  }, [allDrills, query, categoryFilter, difficultyFilter, favoritesOnly, customOnly, favorites]);

  const grouped = useMemo(() => {
    const rank: Record<DrillDifficulty, number> = { Beginner: 0, Intermediate: 1, Advanced: 2 };
    return DRILL_CATEGORIES
      .map(cat => ({
        category: cat,
        drills: filtered
          .filter(d => d.category === cat)
          .sort((a, b) => Number(!!b.custom) - Number(!!a.custom) || rank[a.difficulty] - rank[b.difficulty]),
      }))
      .filter(g => g.drills.length > 0);
  }, [filtered]);

  const anyFilter = query || categoryFilter !== 'All' || difficultyFilter !== 'All' || favoritesOnly || customOnly;

  const clearFilters = () => {
    setQuery(''); setCategoryFilter('All'); setDifficultyFilter('All');
    setFavoritesOnly(false); setCustomOnly(false);
  };

  // ── Favorites ──
  const onToggleFavorite = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const res = await toggleFavorite(id);
    if (!res.ok) setActionError(`Could not update favorite: ${res.error}`);
  };

  // ── Custom drill form ──
  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setActionError(null);
    setModalOpen(true);
  };

  const openEdit = (d: DisplayDrill) => {
    setEditingId(d.id);
    setForm({
      name: d.name, category: d.category, difficulty: d.difficulty, summary: d.summary,
      distance: d.distance, rounds: d.rounds, timeLimit: d.timeLimit, position: d.position,
      equipment: d.equipment.join(', '), setup: d.setup, procedure: d.procedure.join('\n'),
      scoring: d.scoring, standard: d.standard, tips: d.tips.join('\n'),
    });
    setActionError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    const existing = editingId ? customDrills.find(d => d.id === editingId) : undefined;
    const drill: CustomDrill = {
      id: editingId ?? generateId(),
      custom: true,
      createdAt: existing?.createdAt,
      name: form.name.trim(),
      category: form.category,
      difficulty: form.difficulty,
      summary: form.summary.trim(),
      distance: form.distance.trim(),
      rounds: form.rounds.trim(),
      timeLimit: form.timeLimit.trim(),
      position: form.position.trim(),
      equipment: commas(form.equipment),
      setup: form.setup.trim(),
      procedure: lines(form.procedure),
      scoring: form.scoring.trim(),
      standard: form.standard.trim(),
      tips: lines(form.tips),
    };
    const res = await saveDrill(drill);
    setSaving(false);
    if (!res.ok) { setActionError(`Could not save drill: ${res.error}`); return; }
    setModalOpen(false);
    setExpandedId(drill.id);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this drill?')) return;
    const res = await deleteDrill(id);
    if (!res.ok) setActionError(`Could not delete drill: ${res.error}`);
    else if (expandedId === id) setExpandedId(null);
  };

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm(f => ({ ...f, [k]: v }));

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">Drill Center</h2>
          <p className="text-xs text-slate-500 mt-0.5">Long-range precision rifle drills: browse, favorite, and add your own.</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={() => setTimer({ open: true })}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors"
        >
          <Timer className="w-3.5 h-3.5" />Timer
        </button>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors flex-shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />Add Drill
        </button>
        </div>
      </div>

      {/* Safety rules */}
      <div className="rounded-lg border border-amber-700/60 bg-amber-900/10 px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-2">5 Universal Rules of Gun Safety</p>
        <ol className="space-y-1 text-sm text-slate-300 list-decimal pl-5">
          <li>Treat every firearm as if it is loaded.</li>
          <li>Never point the muzzle at anything you are not willing to destroy.</li>
          <li>Keep your finger off the trigger until your sights are on the target and you have decided to shoot.</li>
          <li>Be sure of your target, what is in front of it, and what is beyond it.</li>
          <li>Keep the firearm unloaded and the action open until you are ready to use it.</li>
        </ol>
      </div>

      {actionError && (
        <div className="flex items-start justify-between gap-3 text-xs text-red-300 bg-red-950/30 border border-red-900/60 rounded-md px-3 py-2">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="text-red-400 hover:text-red-200"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
              placeholder="Search drills (name, equipment, skill, position…)"
              className={`${inputCls} pl-9`}
            />
          </div>
          <div className="w-full sm:w-44">
            <Select value={difficultyFilter} onValueChange={(v: string) => setDifficultyFilter(v as any)}>
              <SelectTrigger className="bg-slate-950 border-slate-700 text-white h-9 text-sm"><SelectValue placeholder="Difficulty" /></SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="All" className="text-white">All difficulties</SelectItem>
                {DRILL_DIFFICULTIES.map(d => <SelectItem key={d} value={d} className="text-white">{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...DRILL_CATEGORIES] as const).map(c => (
            <button
              key={c}
              onClick={() => setCategoryFilter(c as any)}
              className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                categoryFilter === c
                  ? 'bg-amber-500 border-amber-500 text-slate-900 font-bold'
                  : 'border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >{c}</button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setFavoritesOnly(v => !v)}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border transition-colors ${
              favoritesOnly ? 'border-amber-600 text-amber-400 bg-amber-900/20' : 'border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-400' : ''}`} />Favorites
          </button>
          <button
            onClick={() => setCustomOnly(v => !v)}
            className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
              customOnly ? 'border-amber-600 text-amber-400 bg-amber-900/20' : 'border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >My drills</button>
          <span className="text-xs text-slate-500 ml-auto">
            {filtered.length} of {allDrills.length} drills
            {anyFilter ? <button onClick={clearFilters} className="ml-2 text-amber-400 hover:text-amber-300">Clear</button> : null}
          </span>
        </div>
      </div>

      {loading && <p className="text-xs text-slate-500">Loading your drills…</p>}

      {/* List grouped by category */}
      {grouped.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-lg">
          <p className="text-sm text-slate-500">
            {favoritesOnly && favorites.size === 0 ? 'No favorites yet. Tap the star on a drill to save it here.' : 'No drills match your filters.'}
          </p>
        </div>
      ) : grouped.map(({ category, drills }) => (
        <div key={category} className="space-y-2">
          <div className="flex items-center gap-2 pt-1">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">{category}</h3>
            <span className="text-[10px] text-slate-600">{drills.length}</span>
            <div className="flex-1 border-t border-slate-800" />
          </div>

          {drills.map(d => {
            const open = expandedId === d.id;
            const fav = favorites.has(d.id);
            return (
              <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedId(open ? null : d.id)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpandedId(open ? null : d.id); } }}
                  className="w-full flex items-start gap-3 px-3 py-3 hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
                >
                  <button
                    onClick={e => onToggleFavorite(e, d.id)}
                    aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
                    className="p-1 -ml-1 flex-shrink-0 text-slate-500 hover:text-amber-400 transition-colors"
                  >
                    <Star className={`w-4 h-4 ${fav ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white">{d.name}</span>
                      <span className={`text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded border ${DIFFICULTY_STYLE[d.difficulty]}`}>{d.difficulty}</span>
                      {d.custom && <span className="text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded border border-slate-600 text-slate-400">My drill</span>}
                    </div>
                    {d.summary && <p className="text-xs text-slate-400 leading-snug">{d.summary}</p>}
                    <div className="flex flex-wrap gap-1.5">
                      <Chip icon={MapPin}>{d.distance}</Chip>
                      <Chip icon={Hash}>{d.rounds ? (/^[\d\s–-]+$/.test(d.rounds) ? `${d.rounds} rds` : d.rounds) : ''}</Chip>
                      <Chip icon={Clock}>{d.timeLimit}</Chip>
                      <Chip icon={Target}>{d.position}</Chip>
                    </div>
                  </div>
                  <span className="text-slate-500 flex-shrink-0 mt-1">
                    {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </div>

                {open && (
                  <div className="border-t border-slate-800 px-4 py-4 space-y-4">
                    {d.setup && <Section title="Setup">{d.setup}</Section>}
                    {d.equipment.length > 0 && (
                      <Section title="Equipment">
                        <ul className="space-y-0.5">
                          {d.equipment.map((e, i) => (
                            <li key={i} className="flex items-start gap-2"><Package className="w-3 h-3 text-slate-600 mt-1 flex-shrink-0" />{e}</li>
                          ))}
                        </ul>
                      </Section>
                    )}
                    {d.procedure.length > 0 && (
                      <Section title="Procedure">
                        <ol className="space-y-1.5">
                          {d.procedure.map((s, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-amber-500 font-mono text-xs w-4 flex-shrink-0 mt-0.5">{i + 1}.</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ol>
                      </Section>
                    )}
                    {d.scoring && <Section title="Scoring">{d.scoring}</Section>}
                    {d.standard && <Section title="What good looks like">{d.standard}</Section>}
                    {d.tips.length > 0 && (
                      <Section title="Tips">
                        <ul className="space-y-1">
                          {d.tips.map((t, i) => (
                            <li key={i} className="flex items-start gap-2"><Crosshair className="w-3 h-3 text-amber-600 mt-1 flex-shrink-0" />{t}</li>
                          ))}
                        </ul>
                      </Section>
                    )}

                    <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
                      <button onClick={() => setTimer({ open: true, name: d.name, par: parseSeconds(d.timeLimit) })} className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 transition-colors">
                        <Timer className="w-3.5 h-3.5" />Run with timer
                      </button>
                    </div>
                    {d.custom && (
                      <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
                        <button onClick={() => openEdit(d)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 transition-colors">
                          <Pencil className="w-3.5 h-3.5" />Edit
                        </button>
                        <button onClick={() => handleDelete(d.id)} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-400 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}

      <p className="text-[10px] text-slate-600 pt-2">
        Built-in drills are general training ideas. Adjust distances, round counts and time limits to your rifle, range and skill level, and always follow range safety rules.
      </p>

      {timer.open && <DrillTimer drillName={timer.name} initialPar={timer.par} onClose={() => setTimer({ open: false })} />}

      {/* ── Add / edit modal ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-700 overflow-hidden" style={{ backgroundColor: '#111' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <h3 className="text-white font-semibold">{editingId ? 'Edit Drill' : 'Add Drill'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-500 hover:text-white transition-colors"><X className="w-4 h-4" /></button>
            </div>

            <div className="px-5 py-4 space-y-3 max-h-[70vh] overflow-y-auto">
              {actionError && <p className="text-xs text-red-400">{actionError}</p>}
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Name *</Label>
                <Input value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('name', e.target.value)} className={inputCls} placeholder="e.g. 600 yd cold-bore check" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-slate-400 text-xs">Category</Label>
                  <Select value={form.category} onValueChange={(v: string) => set('category', v as DrillCategory)}>
                    <SelectTrigger className="bg-slate-950 border-slate-700 text-white h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      {DRILL_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-white">{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-slate-400 text-xs">Difficulty</Label>
                  <Select value={form.difficulty} onValueChange={(v: string) => set('difficulty', v as DrillDifficulty)}>
                    <SelectTrigger className="bg-slate-950 border-slate-700 text-white h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      {DRILL_DIFFICULTIES.map(c => <SelectItem key={c} value={c} className="text-white">{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Summary</Label>
                <Input value={form.summary} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('summary', e.target.value)} className={inputCls} placeholder="One line on what the drill trains" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-slate-400 text-xs">Distance</Label>
                  <Input value={form.distance} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('distance', e.target.value)} className={inputCls} placeholder="e.g. 300–600 yd" />
                </div>
                <div className="space-y-1">
                  <Label className="text-slate-400 text-xs">Rounds</Label>
                  <Input value={form.rounds} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('rounds', e.target.value)} className={inputCls} placeholder="e.g. 10" />
                </div>
                <div className="space-y-1">
                  <Label className="text-slate-400 text-xs">Time limit</Label>
                  <Input value={form.timeLimit} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('timeLimit', e.target.value)} className={inputCls} placeholder="e.g. 90 s par, or None" />
                </div>
                <div className="space-y-1">
                  <Label className="text-slate-400 text-xs">Position</Label>
                  <Input value={form.position} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('position', e.target.value)} className={inputCls} placeholder="e.g. Prone, bipod + bag" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Equipment <span className="text-slate-600">(comma separated)</span></Label>
                <Input value={form.equipment} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('equipment', e.target.value)} className={inputCls} placeholder="Steel target, timer, wind flags" />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Setup</Label>
                <textarea value={form.setup} onChange={e => set('setup', e.target.value)} rows={2} className={textareaCls} />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Procedure <span className="text-slate-600">(one step per line)</span></Label>
                <textarea value={form.procedure} onChange={e => set('procedure', e.target.value)} rows={5} className={textareaCls} />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Scoring</Label>
                <textarea value={form.scoring} onChange={e => set('scoring', e.target.value)} rows={2} className={textareaCls} />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">What good looks like</Label>
                <textarea value={form.standard} onChange={e => set('standard', e.target.value)} rows={2} className={textareaCls} />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Tips <span className="text-slate-600">(one per line)</span></Label>
                <textarea value={form.tips} onChange={e => set('tips', e.target.value)} rows={3} className={textareaCls} />
              </div>
            </div>

            <div className="px-5 py-4 border-t border-slate-800 flex items-center justify-end gap-2">
              <button
                onClick={() => setModalOpen(false)}
                className="h-9 px-4 text-xs rounded-md border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >Cancel</button>
              <button
                onClick={handleSave}
                disabled={!form.name.trim() || saving}
                className="h-9 px-4 text-xs rounded-md bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-1.5 disabled:opacity-40 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />{saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Drill'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
