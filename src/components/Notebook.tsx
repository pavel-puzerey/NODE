import React, { useMemo, useState } from 'react';
import {
  Plus, Search, X, Save, Pencil, Trash2, StickyNote, ListChecks, CalendarDays, Trophy,
  FlaskConical, ShoppingCart, MapPin,
} from 'lucide-react';
import { useNotebook, NotebookItem, NotebookKind } from '../hooks/useNotebook';
import { DRILL_LIBRARY } from '../data/drillLibrary';
import { generateId } from '../utils/id';

// ─── Per-kind configuration ───────────────────────────────────────────────────
type FieldType = 'text' | 'date' | 'select' | 'url';
interface Field { key: string; label: string; type: FieldType; options?: string[]; placeholder?: string; list?: string[] }

interface KindConfig {
  kind: NotebookKind;
  label: string;
  icon: React.ElementType;
  addLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  bodyLabel?: string;           // omit for no body
  fields: Field[];
  doneLabel?: string;           // present → items have a checkbox
  empty: string;
  sort: (a: NotebookItem, b: NotebookItem) => number;
}

const PRIORITIES = ['High', 'Medium', 'Low'];
const prioRank = (p?: string) => Math.max(0, PRIORITIES.indexOf(p ?? 'Medium'));
const byDateDesc = (a: NotebookItem, b: NotebookItem) => (b.data.date ?? '').localeCompare(a.data.date ?? '');
const doneLast = (a: NotebookItem, b: NotebookItem) => Number(a.done) - Number(b.done);

const CONFIGS: KindConfig[] = [
  {
    kind: 'note', label: 'Notes', icon: StickyNote, addLabel: 'Add Note', titleLabel: 'Title', titlePlaceholder: 'Note title',
    bodyLabel: 'Note',
    fields: [{ key: 'category', label: 'Category', type: 'select', options: ['General', 'Rifle', 'Range', 'Ideas', 'Other'] }],
    empty: 'No notes yet.',
    sort: () => 0,
  },
  {
    kind: 'action', label: 'Action Items', icon: ListChecks, addLabel: 'Add Action Item', titleLabel: 'Task', titlePlaceholder: 'e.g. Re-torque scope rings',
    bodyLabel: 'Details',
    fields: [
      { key: 'priority', label: 'Priority', type: 'select', options: PRIORITIES },
      { key: 'due', label: 'Due date', type: 'date' },
    ],
    doneLabel: 'Done', empty: 'No action items.',
    sort: (a, b) => doneLast(a, b) || (a.data.due || '9999').localeCompare(b.data.due || '9999') || prioRank(a.data.priority) - prioRank(b.data.priority),
  },
  {
    kind: 'training', label: 'Training Schedule', icon: CalendarDays, addLabel: 'Schedule Session', titleLabel: 'Session', titlePlaceholder: 'e.g. Positional practice',
    bodyLabel: 'Plan / notes',
    fields: [
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'time', label: 'Time', type: 'text', placeholder: 'e.g. 8:00 AM' },
      { key: 'drill', label: 'Drill', type: 'text', placeholder: 'Pick from Drill Center or type your own', list: DRILL_LIBRARY.map(d => d.name) },
      { key: 'location', label: 'Location', type: 'text' },
    ],
    doneLabel: 'Completed', empty: 'Nothing scheduled.',
    sort: (a, b) => doneLast(a, b) || (a.data.date || '9999').localeCompare(b.data.date || '9999'),
  },
  {
    kind: 'match', label: 'Match Notes', icon: Trophy, addLabel: 'Add Match Notes', titleLabel: 'Match', titlePlaceholder: 'Match name',
    bodyLabel: 'What worked, what did not, lessons',
    fields: [
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'rifle', label: 'Rifle / load', type: 'text' },
      { key: 'result', label: 'Result', type: 'text', placeholder: 'Score or placing' },
    ],
    empty: 'No match notes yet.', sort: byDateDesc,
  },
  {
    kind: 'loaddev', label: 'Load Dev Notes', icon: FlaskConical, addLabel: 'Add Load Notes', titleLabel: 'Load / test', titlePlaceholder: 'e.g. 140 ELD-M ladder test',
    bodyLabel: 'Observations',
    fields: [
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'cartridge', label: 'Cartridge', type: 'text', placeholder: 'e.g. 6.5 Creedmoor' },
      { key: 'components', label: 'Components', type: 'text', placeholder: 'Bullet / powder / primer / brass' },
      { key: 'result', label: 'Result', type: 'text', placeholder: 'e.g. 0.6 MOA, SD 8 fps' },
    ],
    empty: 'No load development notes yet.', sort: byDateDesc,
  },
  {
    kind: 'wish', label: 'Wish List', icon: ShoppingCart, addLabel: 'Add Item', titleLabel: 'Item', titlePlaceholder: 'e.g. Tripod head',
    bodyLabel: 'Notes',
    fields: [
      { key: 'category', label: 'Category', type: 'select', options: ['Rifle', 'Optic', 'Accessory', 'Ammo / components', 'Training', 'Other'] },
      { key: 'priority', label: 'Priority', type: 'select', options: PRIORITIES },
      { key: 'cost', label: 'Est. cost', type: 'text', placeholder: 'e.g. $350' },
      { key: 'link', label: 'Link', type: 'url', placeholder: 'https://…' },
    ],
    doneLabel: 'Purchased', empty: 'Wish list is empty.',
    sort: (a, b) => doneLast(a, b) || prioRank(a.data.priority) - prioRank(b.data.priority),
  },
  {
    kind: 'range', label: 'Ranges', icon: MapPin, addLabel: 'Add Range', titleLabel: 'Range', titlePlaceholder: 'Range name',
    bodyLabel: 'Notes (rules, backstops, wind, parking…)',
    fields: [
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'maxDistance', label: 'Max distance', type: 'text', placeholder: 'e.g. 1,000 yd' },
      { key: 'contact', label: 'Phone / website', type: 'text' },
    ],
    empty: 'No ranges saved yet.',
    sort: (a, b) => a.title.localeCompare(b.title),
  },
];

const inputCls = 'bg-slate-950 border border-slate-700 text-white text-sm rounded-md px-3 h-9 w-full focus:outline-none focus:border-amber-600 placeholder:text-slate-600';
const textareaCls = 'bg-slate-950 border border-slate-700 text-white text-sm rounded-md px-3 py-2 w-full focus:outline-none focus:border-amber-600 resize-y placeholder:text-slate-600';

const PRIO_STYLE: Record<string, string> = {
  High: 'text-red-400 border-red-700/60 bg-red-900/20',
  Medium: 'text-amber-400 border-amber-700/60 bg-amber-900/20',
  Low: 'text-green-400 border-green-700/60 bg-green-900/20',
};

function formatDate(d?: string) {
  if (!d) return '';
  const [y, m, day] = d.split('-').map(Number);
  if (!y) return d;
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

// ─── Component ────────────────────────────────────────────────────────────────
export function Notebook() {
  const { items, loading, loadError, saveItem, setDone, deleteItem } = useNotebook();
  const [kind, setKind] = useState<NotebookKind>('note');
  const [query, setQuery] = useState('');
  const [hideDone, setHideDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<NotebookItem | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [data, setData] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const cfg = CONFIGS.find(c => c.kind === kind)!;

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    items.forEach(i => { c[i.kind] = (c[i.kind] ?? 0) + (i.done && CONFIGS.find(x => x.kind === i.kind)?.doneLabel ? 0 : 1); });
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter(i => i.kind === kind)
      .filter(i => !(hideDone && i.done))
      .filter(i => !q || [i.title, i.body, ...Object.values(i.data)].join(' ').toLowerCase().includes(q))
      .sort(cfg.sort);
  }, [items, kind, query, hideDone, cfg]);

  const openAdd = () => {
    setEditing(null); setTitle(''); setBody('');
    const defaults: Record<string, string> = {};
    cfg.fields.forEach(f => { if (f.type === 'select' && f.options) defaults[f.key] = f.key === 'priority' ? 'Medium' : f.options[0]; });
    if (cfg.fields.some(f => f.key === 'date' && cfg.kind !== 'training' && cfg.kind !== 'action')) defaults.date = new Date().toISOString().slice(0, 10);
    setData(defaults); setError(null); setModal(true);
  };
  const openEdit = (i: NotebookItem) => {
    setEditing(i); setTitle(i.title); setBody(i.body); setData({ ...i.data }); setError(null); setModal(true);
  };

  const submit = async () => {
    if (!title.trim()) return;
    setSaving(true);
    const clean: Record<string, string> = {};
    cfg.fields.forEach(f => { const v = (data[f.key] ?? '').trim(); if (v) clean[f.key] = v; });
    const res = await saveItem({ id: editing?.id ?? generateId(), kind, title: title.trim(), body: body.trim(), done: editing?.done ?? false, data: clean });
    setSaving(false);
    if (!res.ok) { setError(`Could not save: ${res.error}`); return; }
    setModal(false);
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this entry?')) return;
    const res = await deleteItem(id);
    if (!res.ok) setError(`Could not delete: ${res.error}`);
  };
  const toggle = async (i: NotebookItem) => {
    const res = await setDone(i.id, !i.done);
    if (!res.ok) setError(`Could not update: ${res.error}`);
  };

  const meta = (i: NotebookItem): React.ReactNode[] => {
    const out: React.ReactNode[] = [];
    cfg.fields.forEach(f => {
      const v = i.data[f.key];
      if (!v) return;
      if (f.key === 'priority') { out.push(<span key={f.key} className={`text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded border ${PRIO_STYLE[v] ?? ''}`}>{v}</span>); return; }
      if (f.type === 'url') { out.push(<a key={f.key} href={v} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="text-xs text-amber-400 hover:text-amber-300 underline">Link</a>); return; }
      const text = f.type === 'date' ? `${f.key === 'due' ? 'Due ' : ''}${formatDate(v)}` : f.key === 'drill' ? `Drill: ${v}` : f.key === 'cost' ? v : f.key === 'result' ? `Result: ${v}` : f.key === 'maxDistance' ? `Max ${v}` : v;
      out.push(<span key={f.key} className="text-xs text-slate-400 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5">{text}</span>);
    });
    return out;
  };

  const showBodyEdit = !!cfg.bodyLabel;

  const groups = [{ name: '', rows: visible }];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">Notebook</h2>
          <p className="text-xs text-slate-500 mt-0.5">Notes, action items, training schedule, match and load notes, wish list and ranges.</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors flex-shrink-0">
          <Plus className="w-3.5 h-3.5" />{cfg.addLabel}
        </button>
      </div>

      {(error || loadError) && (
        <div className="flex items-start justify-between gap-3 text-xs text-red-300 bg-red-950/30 border border-red-900/60 rounded-md px-3 py-2">
          <span>{error ?? `Could not load your notebook: ${loadError}. Make sure the notebook_items table exists.`}</span>
          {error && <button onClick={() => setError(null)} className="text-red-400 hover:text-red-200"><X className="w-3.5 h-3.5" /></button>}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {CONFIGS.map(c => {
          const Icon = c.icon; const active = c.kind === kind;
          return (
            <button key={c.kind} onClick={() => { setKind(c.kind); setQuery(''); }}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border whitespace-nowrap transition-colors ${active ? 'bg-amber-500 border-amber-500 text-slate-900 font-bold' : 'border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800'}`}>
              <Icon className="w-3.5 h-3.5" />{c.label}
              {(counts[c.kind] ?? 0) > 0 && <span className={`text-[10px] ${active ? 'text-slate-800' : 'text-slate-500'}`}>{counts[c.kind]}</span>}
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={`Search ${cfg.label.toLowerCase()}`} className={`${inputCls} pl-9`} />
        </div>
        <div className="flex items-center gap-3">
          {cfg.doneLabel && (
            <label className="flex items-center gap-1.5 text-xs text-slate-400 whitespace-nowrap">
              <input type="checkbox" checked={hideDone} onChange={e => setHideDone(e.target.checked)} className="accent-amber-500" />Hide {cfg.doneLabel.toLowerCase()}
            </label>
          )}
        </div>
      </div>

      {loading ? <p className="text-xs text-slate-500">Loading…</p> : visible.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-lg">
          <p className="text-sm text-slate-500">{query ? 'Nothing matches your search.' : cfg.empty}</p>
        </div>
      ) : groups.map(g => (
        <div key={g.name} className="space-y-2">
          {g.name && (
            <div className="flex items-center gap-2 pt-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">{g.name}</h3>
              <div className="flex-1 border-t border-slate-800" />
            </div>
          )}
          {g.rows.map(i => (
            <div key={i.id} className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-3 flex items-start gap-3">
              {cfg.doneLabel && (
                <input type="checkbox" checked={i.done} onChange={() => toggle(i)} aria-label={cfg.doneLabel}
                  className="mt-1 w-4 h-4 accent-amber-500 flex-shrink-0 cursor-pointer" />
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className={`text-sm font-semibold ${i.done ? 'text-slate-500 line-through' : 'text-white'}`}>{i.title}</p>
                {meta(i).length > 0 && <div className="flex flex-wrap gap-1.5 items-center">{meta(i)}</div>}
                {i.body && <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{i.body}</p>}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => openEdit(i)} className="text-slate-500 hover:text-amber-400" aria-label="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                <button onClick={() => remove(i.id)} className="text-slate-500 hover:text-red-400" aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="w-full max-w-lg rounded-xl border border-slate-700 overflow-hidden" style={{ backgroundColor: '#111' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <h3 className="text-white font-semibold">{editing ? 'Edit' : cfg.addLabel}</h3>
              <button onClick={() => setModal(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="px-5 py-4 space-y-3 max-h-[70vh] overflow-y-auto">
              {error && <p className="text-xs text-red-400">{error}</p>}
              <label className="block space-y-1 text-xs text-slate-400">{cfg.titleLabel} *
                <input value={title} onChange={e => setTitle(e.target.value)} placeholder={cfg.titlePlaceholder} className={inputCls} autoFocus />
              </label>
              <div className="grid grid-cols-2 gap-3">
                {cfg.fields.map(f => (
                  <label key={f.key} className={`block space-y-1 text-xs text-slate-400 ${f.type === 'url' || f.key === 'components' || f.key === 'drill' ? 'col-span-2' : ''}`}>{f.label}
                    {f.type === 'select' ? (
                      <select value={data[f.key] ?? ''} onChange={e => setData(d => ({ ...d, [f.key]: e.target.value }))} className={inputCls}>
                        {f.options!.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <>
                        <input type={f.type === 'date' ? 'date' : f.type === 'url' ? 'url' : 'text'} value={data[f.key] ?? ''}
                          onChange={e => setData(d => ({ ...d, [f.key]: e.target.value }))} placeholder={f.placeholder}
                          list={f.list ? `nb-${f.key}` : undefined} style={f.type === 'date' ? { colorScheme: 'dark' } : undefined} className={inputCls} />
                        {f.list && <datalist id={`nb-${f.key}`}>{f.list.map(o => <option key={o} value={o} />)}</datalist>}
                      </>
                    )}
                  </label>
                ))}
              </div>
              {showBodyEdit && (
                <label className="block space-y-1 text-xs text-slate-400">{cfg.bodyLabel}
                  <textarea value={body} onChange={e => setBody(e.target.value)} rows={6} className={textareaCls} />
                </label>
              )}
            </div>
            <div className="px-5 py-4 border-t border-slate-800 flex justify-end gap-2">
              <button onClick={() => setModal(false)} className="h-9 px-4 text-xs rounded-md border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800">Cancel</button>
              <button onClick={submit} disabled={!title.trim() || saving} className="h-9 px-4 text-xs rounded-md bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-1.5 disabled:opacity-40">
                <Save className="w-3.5 h-3.5" />{saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
