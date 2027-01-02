import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { AutoInput } from './ui/AutoInput';
import { COMMON_BULLETS, COMMON_POWDERS, COMMON_PRIMERS, GEAR } from '../data/autofill';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Textarea } from '../components/ui/textarea';
import { Plus, Edit, Trash2, Save, X, Beaker, Package, Zap, Copy, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { Load, GearItem } from '../types';
import { useLoadDies, LoadDies } from '../hooks/useLoadDies';
import { generateId } from '../utils/id';
import { useToast } from './ui/toast';
import { PageHeader, HeaderButton } from './ui/PageHeader';
import { EmptyState } from './ui/EmptyState';
import { RowHeader, Cell } from './ui/RowGrid';
import { CloseButton } from './ui/CloseButton';

const FAV_COLS = '68px minmax(0,1.6fr) minmax(0,1fr) 40px';
const LOAD_COLS = '68px minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) 136px';

// Dies come from the Reloading Gear inventory, so a die is picked rather than typed. Anything not in the list can still be entered.
export interface DieOptions { sizing: string[]; mandrel: string[]; seating: string[]; bullet: string[]; powder: string[]; primer: string[]; brass: string[] }
const gearLabel = (g: GearItem) => [g.brand, g.model].filter(Boolean).join(' ').trim();
function dieOptionsFrom(gear: GearItem[]): DieOptions {
  const of = (t: string) => Array.from(new Set(gear.filter(g => (g.gearType as string) === t).map(gearLabel).filter(Boolean))).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true }));
  // Your own Reloading Gear comes first, then the built-in list of common products.
  const withBuiltIn = (own: string[], builtIn: string[]) => [...own, ...builtIn.filter(b => !own.includes(b))];
  return {
    sizing: of('Sizing Die'), mandrel: of('Expander Mandrel Die'), seating: of('Seating Die'),
    bullet: withBuiltIn(of('Bullet'), COMMON_BULLETS),
    powder: withBuiltIn(of('Powder'), COMMON_POWDERS),
    primer: withBuiltIn(of('Primer'), COMMON_PRIMERS),
    brass: withBuiltIn(of('Case'), Object.keys(GEAR['Case'])),
  };
}

function DieSelect({ id, label, value, options, onChange, gearName }: {
  id: string; label: string; value: string; options: string[]; onChange: (v: string) => void; gearName: string;
}) {
  const [custom, setCustom] = useState(() => !!value && !options.includes(value));
  const selectCls = 'w-full h-9 rounded-md text-sm px-3 bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-600';
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-slate-400 text-xs">{label}</Label>
      <select id={id} className={selectCls} value={custom ? '__custom__' : value}
        onChange={e => {
          if (e.target.value === '__custom__') { setCustom(true); onChange(''); }
          else { setCustom(false); onChange(e.target.value); }
        }}>
        <option value="">{options.length ? 'Select a die…' : 'None in Reloading Gear yet'}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
        <option value="__custom__">Other (type it)…</option>
      </select>
      {custom && (
        <Input value={value} onChange={e => onChange(e.target.value)} className="bg-slate-950 border-slate-700 text-white mt-1.5"
          placeholder={`e.g. ${gearName}`} aria-label={`${label}, custom`} autoFocus />
      )}
    </div>
  );
}

interface LoadFormProps {
  data: Partial<Load>;
  onChange: (field: keyof Load, value: string | number) => void;
  dieOptions: DieOptions;
}

// Moved outside to prevent re-creation on every keystroke
const LoadForm = ({ data, onChange, dieOptions }: LoadFormProps) => (
  <div className="space-y-3">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div className="space-y-1 md:col-span-2">
        <Label className="text-slate-400 text-xs">Bullet (Brand, Model, Weight)</Label>
        <div className="relative">
          <Package className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <AutoInput value={data.bulletId || ''} onChange={(v) => onChange('bulletId', v)} options={dieOptions.bullet}
            className="bg-slate-950 border-slate-700 text-white pl-9" 
            placeholder="e.g. Hornady ELD-M 140gr" 
          />
        </div>
      </div>
      
      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">Powder</Label>
        <div className="relative">
          <Zap className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <AutoInput value={data.powderId || ''} onChange={(v) => onChange('powderId', v)} options={dieOptions.powder}
            className="bg-slate-950 border-slate-700 text-white pl-9" 
            placeholder="e.g. H4350" 
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">Charge Weight (gr)</Label>
        <Input 
          type="number"
          step="0.1"
          value={data.charge || ''} 
          onChange={(e) => onChange('charge', parseFloat(e.target.value))}
          className="bg-slate-950 border-slate-700 text-white" 
          placeholder="42.5" 
        />
      </div>

      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">Case</Label>
        <AutoInput value={data.caseId || ''} onChange={(v) => onChange('caseId', v)} options={dieOptions.brass}
          className="bg-slate-950 border-slate-700 text-white" 
          placeholder="e.g. Lapua" 
        />
      </div>

      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">Primer</Label>
        <AutoInput value={data.primerId || ''} onChange={(v) => onChange('primerId', v)} options={dieOptions.primer}
          className="bg-slate-950 border-slate-700 text-white" 
          placeholder="e.g. CCI BR4" 
        />
      </div>

      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">OAL (in)</Label>
        <Input 
          type="number"
          step="0.001"
          value={data.oal || ''} 
          onChange={(e) => onChange('oal', parseFloat(e.target.value))}
          className="bg-slate-950 border-slate-700 text-white" 
          placeholder="2.800" 
        />
      </div>

      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">Seating Depth (in) <span className="text-slate-600">bullet base → case mouth</span></Label>
        <Input 
          type="number"
          step="0.001"
          value={data.seatingDepthIn || ''} 
          onChange={(e) => onChange('seatingDepthIn', parseFloat(e.target.value))}
          className="bg-slate-950 border-slate-700 text-white" 
          placeholder="0.002" 
        />
      </div>

      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">Distance from Lands (in)</Label>
        <Input 
          type="number"
          step="0.001"
          value={(data as any).distanceFromLands || ''} 
          onChange={(e) => onChange('distanceFromLands' as any, parseFloat(e.target.value))}
          className="bg-slate-950 border-slate-700 text-white" 
          placeholder="0.020" 
        />
      </div>

      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">CBTO (in) <span className="text-slate-600">cartridge base to ogive</span></Label>
        <Input 
          type="number"
          step="0.001"
          value={(data as any).cbto || ''} 
          onChange={(e) => onChange('cbto' as any, parseFloat(e.target.value))}
          className="bg-slate-950 border-slate-700 text-white" 
          placeholder="1.680" 
        />
      </div>

      <div className="space-y-1">
        <Label className="text-slate-400 text-xs">Neck Tension (in)</Label>
        <Input 
          type="number"
          step="0.001"
          value={data.neckTensionIn || ''} 
          onChange={(e) => onChange('neckTensionIn', parseFloat(e.target.value))}
          className="bg-slate-950 border-slate-700 text-white" 
          placeholder="0.002" 
        />
      </div>
    </div>

    <div className="space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600/80">Dies used</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <DieSelect id="die-sizing" label="Sizing die" value={(data as any).sizingDie || ''} options={dieOptions.sizing} gearName="Redding Type-S Bushing"
          onChange={v => onChange('sizingDie' as any, v)} />
        <DieSelect id="die-mandrel" label="Expander mandrel" value={(data as any).mandrelDie || ''} options={dieOptions.mandrel} gearName="21st Century 6.5mm"
          onChange={v => onChange('mandrelDie' as any, v)} />
        <DieSelect id="die-seating" label="Seating die" value={(data as any).seatingDie || ''} options={dieOptions.seating} gearName="Redding Competition"
          onChange={v => onChange('seatingDie' as any, v)} />
      </div>
    </div>

    <div className="space-y-1">
      <Label className="text-slate-400 text-xs">Notes</Label>
      <Textarea 
        value={data.notes || ''} 
        onChange={(e) => onChange('notes', e.target.value)}
        className="bg-slate-950 border-slate-700 text-white min-h-[60px]" 
        placeholder="Load characteristics, pressure signs, etc." 
      />
    </div>
  </div>
);

interface LoadDevelopmentProps {
  loads: Load[];
  setLoads: (loads: Load[] | ((prev: Load[]) => Load[])) => void;
  gear?: GearItem[];
}

export function LoadDevelopment({ loads, setLoads, gear = [] }: LoadDevelopmentProps) {
  const toast = useToast();
  const { dies, saveDies, deleteDies, loadError: diesError } = useLoadDies();
  const dieOptions = dieOptionsFrom(gear);
  const diesOf = (id: string): Partial<LoadDies> => dies[id] ?? {};
  const dieFields = (d: any) => ({ sizingDie: d.sizingDie || '', mandrelDie: d.mandrelDie || '', seatingDie: d.seatingDie || '' });
  const reportDies = async (p: Promise<{ ok: boolean; error?: string }>) => {
    const r = await p;
    if (!r.ok) toast(`Dies were not saved: ${r.error}. Run load_dies.sql in Supabase.`, 'error');
  };
  const [isAdding, setIsAdding] = useState(false);
  const [expandedBullets, setExpandedBullets] = useState<Set<string>>(new Set());
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showFavorites, setShowFavorites] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Load>>({});
  const [sortBy, setSortBy] = useState<'charge' | 'depth'>('charge');
  const [newLoad, setNewLoad] = useState<Partial<Load>>({
    bulletId: '',
    caseId: '',
    powderId: '',
    primerId: '',
    charge: 0,
    oal: 0,
    seatingDepthIn: 0,
    distanceFromLands: 0,
    cbto: 0,
    neckTensionIn: 0,
    notes: '',
  });

  const handleAdd = () => {
    if (!newLoad.bulletId || !newLoad.charge) {
      toast('Bullet and charge weight are required.', 'error');
      return;
    }

    const load: Load = {
      id: generateId(),
      userId: 'local',
      bulletId: newLoad.bulletId,
      caseId: newLoad.caseId || '',
      powderId: newLoad.powderId || '',
      primerId: newLoad.primerId || '',
      charge: newLoad.charge,
      oal: newLoad.oal || 0,
      seatingDepthIn: newLoad.seatingDepthIn || 0,
      distanceFromLands: (newLoad as any).distanceFromLands || 0,
      cbto: (newLoad as any).cbto || 0,
      neckTensionIn: newLoad.neckTensionIn || 0,
      notes: newLoad.notes,
      createdAt: new Date().toISOString(),
    };

    setLoads([...loads, load]);
    reportDies(saveDies(load.id, dieFields(newLoad)));
    toast('Load recipe saved');
    setNewLoad({
      bulletId: '',
      caseId: '',
      powderId: '',
      primerId: '',
      charge: 0,
      oal: 0,
      seatingDepthIn: 0,
      distanceFromLands: 0,
      cbto: 0,
      neckTensionIn: 0,
      notes: '',
      sizingDie: '', mandrelDie: '', seatingDie: '',
    } as Partial<Load>);
    setIsAdding(false);
  };

  const startEdit = (load: Load) => {
    setEditingId(load.id);
    setEditForm({ ...load, ...dieFields(diesOf(load.id)) } as Partial<Load>);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = () => {
    if (!editingId) return;
    setLoads(loads.map(l => l.id === editingId ? { ...l, ...editForm } as Load : l));
    reportDies(saveDies(editingId, dieFields(editForm)));
    setEditingId(null);
    setEditForm({});
  };

  const deleteLoad = (id: string) => {
    if (confirm('Are you sure you want to delete this load?')) {
      setLoads(loads.filter(l => l.id !== id));
      deleteDies(id);
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const copyLoad = (load: Load) => {
    const copied: Load = {
      ...load,
      id: generateId(),
      charge: load.charge,
      notes: load.notes || undefined,
      createdAt: new Date().toISOString(),
    };
    setLoads([...loads, copied]);
    if (dies[load.id]) reportDies(saveDies(copied.id, dies[load.id]));
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Load Recipes"
        subtitle="Bullet, powder, charge and seating details for every load."
        actions={!isAdding && loads.length > 0 ? <HeaderButton icon={Plus} onClick={() => setIsAdding(true)}>New Load</HeaderButton> : undefined}
      />

      {diesError && (
        <p className="text-xs text-red-300 bg-red-950/30 border border-red-900/60 rounded-md px-3 py-2">
          Die choices could not be loaded ({diesError}). Run load_dies.sql in Supabase, then reload.
        </p>
      )}

      {isAdding && (
        <Card className="relative bg-slate-800 border-slate-700 border-2 border-dashed border-slate-600">
          <CloseButton onClick={() => setIsAdding(false)} label="Close form" />
          <CardHeader>
            <CardTitle className="text-white pr-8">Create New Load Recipe</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <LoadForm dieOptions={dieOptions} data={newLoad} onChange={(field, value) => setNewLoad({ ...newLoad, [field]: value })} />
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
              <Button onClick={() => setIsAdding(false)} variant="outline" className="border-slate-600 text-slate-400 hover:text-white hover:bg-slate-800">Cancel</Button>
              <Button onClick={handleAdd} className="bg-amber-600 hover:bg-amber-700 text-white">
                <Save className="w-4 h-4 mr-2" />Save Recipe
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Favorites section */}
      {favorites.size > 0 && (
        <div className="border border-amber-900/40 rounded-lg overflow-hidden">
          <button
            onClick={() => setShowFavorites(f => !f)}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-amber-900/10 hover:bg-amber-900/20 transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" style={{ fill: 'currentColor' }} />
              <span className="text-sm font-semibold text-amber-400">Favorites</span>
              <span className="text-xs text-amber-600">{favorites.size} {favorites.size === 1 ? 'recipe' : 'recipes'}</span>
            </div>
            {showFavorites ? <ChevronUp className="w-4 h-4 text-amber-600" /> : <ChevronDown className="w-4 h-4 text-amber-600" />}
          </button>
          {showFavorites && (
            <div>
            <div className="pt-2 bg-slate-900"><RowHeader cols={FAV_COLS} labels={['Charge', 'Bullet', 'Powder', '']} pad={16} /></div>
            <div className="divide-y divide-slate-800">
              {loads.filter(l => favorites.has(l.id)).map(load => (
                <div key={load.id} className="node-row-grid node-stack px-4 py-2.5 bg-slate-900 hover:bg-slate-800 transition-colors" style={{ ['--cols' as any]: FAV_COLS }}>
                  <span className="node-first block text-xs font-bold text-amber-400 font-mono tabular-nums border border-amber-900/50 px-2 py-0.5 rounded text-center">{load.charge}gr</span>
                  <span className="min-w-0 truncate text-sm text-white" title={load.bulletId}>{load.bulletId}</span>
                  <Cell>{load.powderId}</Cell>
                  <div className="node-last flex items-center justify-end">
                    <button onClick={() => toggleFavorite(load.id)} className="text-amber-400 hover:text-slate-500 transition-colors p-1" aria-label="Remove from favorites">
                      <Star className="w-3.5 h-3.5" style={{ fill: 'currentColor' }} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3">
        {/* Sort toggle */}
        {loads.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Sort by:</span>
            <button
              onClick={() => setSortBy('charge')}
              className={`text-xs px-2.5 py-1 rounded border transition-colors ${sortBy === 'charge' ? 'border-amber-500 text-amber-400 bg-amber-900/20' : 'border-slate-700 text-slate-500 hover:border-slate-500'}`}
            >Charge weight</button>
            <button
              onClick={() => setSortBy('depth')}
              className={`text-xs px-2.5 py-1 rounded border transition-colors ${sortBy === 'depth' ? 'border-amber-500 text-amber-400 bg-amber-900/20' : 'border-slate-700 text-slate-500 hover:border-slate-500'}`}
            >CBTO</button>
          </div>
        )}
        {(() => {
          const bulletGroups = new Map<string, Load[]>();
          loads.forEach(load => {
            const key = load.bulletId || 'Unknown Bullet';
            if (!bulletGroups.has(key)) bulletGroups.set(key, []);
            bulletGroups.get(key)!.push(load);
          });
          return Array.from(bulletGroups.entries()).map(([bullet, bulletLoads]) => {
            const isOpen = expandedBullets.has(bullet);
            const sorted = [...bulletLoads].sort((a, b) => {
              if (sortBy === 'depth') return ((a as any).cbto || 0) - ((b as any).cbto || 0);
              return (a.charge || 0) - (b.charge || 0);
            });
            return (
              <div key={bullet} className="border border-slate-800 rounded-lg overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-900 hover:bg-slate-800 transition-colors text-left"
                  onClick={() => setExpandedBullets(prev => { const n = new Set(prev); if (n.has(bullet)) n.delete(bullet); else n.add(bullet); return n; })}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-white">{bullet}</span>
                    <span className="text-xs text-slate-500">{bulletLoads.length} {bulletLoads.length === 1 ? 'recipe' : 'recipes'}</span>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </button>
                {isOpen && (
                  <div>
                    <div className="pt-2 bg-slate-950"><RowHeader cols={LOAD_COLS} labels={[{ text: 'Charge' }, 'Powder', 'Brass', 'Primer', '']} pad={16} /></div>
                  <div className="divide-y divide-slate-800/50">
                    {sorted.map((load) => (
                      <div key={load.id}>
                        {editingId === load.id ? (
                          <div className="p-4 bg-slate-900 border-l-2 border-amber-600 space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Editing Recipe</span>
                              <div className="flex gap-1">
                                <Button size="sm" variant="ghost" onClick={cancelEdit} className="text-slate-400 hover:text-white p-1 h-8 w-8"><X className="w-4 h-4" /></Button>
                                <Button size="sm" onClick={saveEdit} className="bg-amber-600 hover:bg-amber-700 p-1 h-8 w-8"><Save className="w-4 h-4" /></Button>
                              </div>
                            </div>
                            <LoadForm dieOptions={dieOptions} data={editForm} onChange={(field, value) => setEditForm({ ...editForm, [field]: value })} />
                          </div>
                        ) : (
                          <div className="bg-slate-950">
                            <div className="node-row-grid node-stack px-4 py-2.5 hover:bg-slate-900 transition-colors cursor-pointer" style={{ ['--cols' as any]: LOAD_COLS }}
                              onClick={() => setExpandedId(expandedId === load.id ? null : load.id)}>
                              <span className="node-first block text-amber-400 text-xs font-bold border border-amber-900/50 px-2 py-0.5 rounded text-center font-mono tabular-nums">{load.charge}gr</span>
                              <Cell label="Powder">{load.powderId}</Cell>
                              <Cell label="Brass">{load.caseId}</Cell>
                              <Cell label="Primer">{load.primerId}</Cell>
                              <div className="node-last flex items-center justify-end gap-1" onClick={e => e.stopPropagation()}>
                                <Button size="sm" variant="ghost" onClick={() => toggleFavorite(load.id)}
                                  className={`h-8 w-8 p-0 ${favorites.has(load.id) ? 'text-amber-400 hover:text-amber-300' : 'text-slate-600 hover:text-amber-400'} hover:bg-slate-700`}>
                                  <Star className="w-4 h-4" style={{ fill: favorites.has(load.id) ? 'currentColor' : 'none' }} />
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => copyLoad(load)} className="text-slate-400 hover:text-amber-400 hover:bg-slate-700 h-8 w-8 p-0"><Copy className="w-4 h-4" /></Button>
                                <Button size="sm" variant="ghost" onClick={() => startEdit(load)} className="text-slate-400 hover:text-white hover:bg-slate-700 h-8 w-8 p-0"><Edit className="w-4 h-4" /></Button>
                                <Button size="sm" variant="ghost" onClick={() => deleteLoad(load.id)} className="text-slate-500 hover:text-red-400 hover:bg-red-900/20 h-8 w-8 p-0"><Trash2 className="w-4 h-4" /></Button>
                              </div>
                            </div>
                            {expandedId === load.id && (
                              <div className="px-4 pb-4 pt-2 border-t border-slate-800 space-y-3">
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-x-3 gap-y-3 text-sm">
                                  {([
                                    ['OAL', load.oal],
                                    ['Seating Depth', load.seatingDepthIn],
                                    ['Dist. from Lands', (load as any).distanceFromLands],
                                    ['CBTO', (load as any).cbto],
                                    ['Neck Tension', load.neckTensionIn],
                                  ] as [string, number | undefined][]).map(([label, v]) => (
                                    <div key={label} className="min-w-0">
                                      <span className="text-slate-500 block text-xs mb-0.5">{label}</span>
                                      <span className={v ? 'text-white font-mono tabular-nums' : 'text-slate-700'}>{v ? `${v}"` : '—'}</span>
                                    </div>
                                  ))}
                                </div>
                                {(diesOf(load.id).sizingDie || diesOf(load.id).mandrelDie || diesOf(load.id).seatingDie) && (
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3 gap-y-2 text-sm">
                                    {([['Sizing die', diesOf(load.id).sizingDie], ['Expander mandrel', diesOf(load.id).mandrelDie], ['Seating die', diesOf(load.id).seatingDie]] as [string, string | undefined][]).map(([label, v]) => (
                                      <div key={label} className="min-w-0">
                                        <span className="text-slate-500 block text-xs mb-0.5">{label}</span>
                                        <span className={v ? 'text-white break-words' : 'text-slate-700'}>{v || '—'}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {load.notes && <div><span className="text-slate-500 block text-xs mb-0.5">Notes</span><span className="text-slate-300 italic">{load.notes}</span></div>}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  </div>
                )}
              </div>
            );
          });
        })()}
      </div>

      {loads.length === 0 && !isAdding && (
        <EmptyState
          icon={Beaker}
          title="Add your first load recipe"
          text="Document bullet, powder, charge and seating depth so range sessions can be tied to a load."
          action={<HeaderButton icon={Plus} onClick={() => setIsAdding(true)}>New Load</HeaderButton>}
        />
      )}
    </div>
  );
}
