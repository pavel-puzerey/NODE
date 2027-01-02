import { useState, useMemo, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, Edit, Save, Package2, AlertTriangle, ChevronDown, ChevronUp, ArrowDownCircle, ArrowUpCircle, Archive, ArchiveRestore } from 'lucide-react';
import { Load, RangeSession, Rifle } from '../types';
import { useAmmoSettings } from '../hooks/useAmmoSettings';
import { PageHeader } from './ui/PageHeader';
import { EmptyState } from './ui/EmptyState';
import { CloseButton } from './ui/CloseButton';

export type AmmoType = 'factory' | 'handload';

// ── Transaction record ────────────────────────────────────────────────────────
export interface AmmoTransaction {
  id: string;
  date: string;         // ISO date string
  type: 'in' | 'out';
  quantity: number;
  barrelId?: string;    // rifle/barrel used for 'out' transactions
  notes?: string;
}

export interface FactoryAmmo {
  id: string;
  type: 'factory';
  brand: string;
  name: string;
  caliber: string;
  bulletWeight: string;
  bulletType: string;
  lot: string;
  quantity: number;
  startingQuantity?: number;
  pricePerRound: string;
  notes: string;
  lowThreshold?: number;
  archived?: boolean;
  transactions: AmmoTransaction[];
  createdAt: string;
}

export interface HandloadAmmo {
  id: string;
  type: 'handload';
  loadId: string;
  quantity: number;
  startingQuantity?: number;
  dateLoaded: string;
  lot: string;
  notes: string;
  lowThreshold?: number;
  archived?: boolean;
  transactions: AmmoTransaction[];
  createdAt: string;
}

export type AmmoItem = FactoryAmmo | HandloadAmmo;

interface AmmoInventoryProps {
  loads: Load[];
  ammo: AmmoItem[];
  setAmmo: (ammo: AmmoItem[] | ((prev: AmmoItem[]) => AmmoItem[])) => void;
  sessions?: RangeSession[];
  rifles?: Rifle[];
}

const BULLET_TYPES = ['FMJ', 'HP', 'JHP', 'SP', 'BTHP', 'ELD-M', 'ELD-X', 'Hybrid', 'VLD', 'HPBT', 'Ballistic Tip', 'Other'];

// ── Helper: derive current quantity from starting qty + transactions ───────────
function computeQuantity(item: AmmoItem): number {
  const base = item.startingQuantity ?? 0;
  const delta = (item.transactions ?? []).reduce((sum, t) => sum + (t.type === 'in' ? t.quantity : -t.quantity), 0);
  return Math.max(0, base + delta);
}

function computeRoundsUsed(item: AmmoItem): number {
  return (item.transactions ?? [])
    .filter(t => t.type === 'out')
    .reduce((sum, t) => sum + t.quantity, 0);
}

function computeRoundsReceived(item: AmmoItem): number {
  return (item.transactions ?? [])
    .filter(t => t.type === 'in')
    .reduce((sum, t) => sum + t.quantity, 0);
}

// ── Transaction entry sub-form ────────────────────────────────────────────────
interface TxFormProps {
  rifles: Rifle[];
  onAdd: (tx: Omit<AmmoTransaction, 'id'>) => void;
}
function TxForm({ rifles, onAdd }: TxFormProps) {
  const [txType, setTxType] = useState<'in' | 'out'>('out');
  const [txQty, setTxQty] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);
  const [txBarrel, setTxBarrel] = useState('__none__');
  const [txNotes, setTxNotes] = useState('');

  const handleAdd = () => {
    const qty = parseInt(txQty);
    if (!qty || qty <= 0) return;
    onAdd({ type: txType, quantity: qty, date: txDate, barrelId: (txBarrel && txBarrel !== '__none__') ? txBarrel : undefined, notes: txNotes || undefined });
    setTxQty(''); setTxNotes(''); setTxBarrel('__none__');
  };

  return (
    <div className="p-3 bg-slate-950 border border-slate-700 rounded-md space-y-3">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Log Transaction</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {/* In / Out toggle */}
        <div className="space-y-1">
          <Label className="text-slate-500 text-xs">Type</Label>
          <div className="flex gap-1 bg-slate-900 rounded p-0.5">
            {(['out', 'in'] as const).map(t => (
              <button key={t} onClick={() => setTxType(t)}
                className={`flex-1 py-1 rounded text-xs font-bold uppercase transition-colors ${txType === t ? (t === 'out' ? 'bg-red-700 text-white' : 'bg-emerald-700 text-white') : 'text-slate-500 hover:text-white'}`}>
                {t === 'in' ? 'Qty In' : 'Qty Out'}
              </button>
            ))}
          </div>
        </div>
        {/* Quantity */}
        <div className="space-y-1">
          <Label className="text-slate-500 text-xs">Quantity *</Label>
          <Input type="number" value={txQty} onChange={e => setTxQty(e.target.value)}
            placeholder="e.g. 20" className="bg-slate-900 border-slate-700 text-white h-9" />
        </div>
        {/* Date */}
        <div className="space-y-1">
          <Label className="text-slate-500 text-xs">Date</Label>
          <Input type="date" value={txDate} onChange={e => setTxDate(e.target.value)}
            className="bg-slate-900 border-slate-700 text-white h-9" />
        </div>
        {/* Barrel (only relevant for 'out') */}
        {txType === 'out' && (
          <div className="space-y-1">
            <Label className="text-slate-500 text-xs">Barrel / Rifle</Label>
            {rifles.length > 0 ? (
              <Select value={txBarrel} onValueChange={setTxBarrel}>
                <SelectTrigger className="bg-slate-900 border-slate-700 text-white h-9">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 max-h-60 overflow-y-auto">
                  <SelectItem value="__none__" className="text-slate-400">— None —</SelectItem>
                  {rifles.map(r => (
                    <SelectItem key={r.id} value={r.id} className="text-white">
                      {r.name}{r.caliber ? ` (${r.caliber})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input value={txBarrel} onChange={e => setTxBarrel(e.target.value)}
                placeholder="Barrel/rifle ID" className="bg-slate-900 border-slate-700 text-white h-9" />
            )}
          </div>
        )}
      </div>
      <div className="flex gap-2 items-end">
        <div className="flex-1 space-y-1">
          <Label className="text-slate-500 text-xs">Notes</Label>
          <Input value={txNotes} onChange={e => setTxNotes(e.target.value)}
            placeholder="Range session, purpose, etc." className="bg-slate-900 border-slate-700 text-white h-9" />
        </div>
        <Button onClick={handleAdd} className={`h-9 text-white ${txType === 'in' ? 'bg-emerald-700 hover:bg-emerald-600' : 'bg-red-700 hover:bg-red-600'}`}>
          {txType === 'in' ? <ArrowDownCircle className="w-4 h-4 mr-1.5" /> : <ArrowUpCircle className="w-4 h-4 mr-1.5" />}
          Add
        </Button>
      </div>
    </div>
  );
}

// ── Quick inline qty entry (always visible on card) ───────────────────────────
interface QuickTxRowProps {
  rifles: Rifle[];
  onAdd: (tx: Omit<AmmoTransaction, 'id'>) => void;
}
function QuickTxRow({ rifles, onAdd }: QuickTxRowProps) {
  const [qty, setQty] = useState('');
  const [barrel, setBarrel] = useState('__none__');
  const today = new Date().toISOString().split('T')[0];

  const handleIn = () => {
    const n = parseInt(qty);
    if (!n || n <= 0) return;
    onAdd({ type: 'in', quantity: n, date: today });
    setQty('');
  };
  const handleOut = () => {
    const n = parseInt(qty);
    if (!n || n <= 0) return;
    onAdd({ type: 'out', quantity: n, date: today, barrelId: barrel !== '__none__' ? barrel : undefined });
    setQty(''); setBarrel('__none__');
  };

  return (
    <div className="px-3 pb-3 flex items-center gap-2 flex-wrap">
      <Input
        type="number"
        value={qty}
        onChange={e => setQty(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') handleOut(); }}
        placeholder="Qty"
        className="w-20 h-8 text-xs bg-slate-950 border-slate-700 text-white"
      />
      {rifles.length > 0 && (
        <Select value={barrel} onValueChange={setBarrel}>
          <SelectTrigger className="h-8 text-xs bg-slate-950 border-slate-700 text-white w-36">
            <SelectValue placeholder="Rifle…" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-700 max-h-60 overflow-y-auto">
            <SelectItem value="__none__" className="text-slate-400 text-xs">— No rifle —</SelectItem>
            {rifles.map(r => (
              <SelectItem key={r.id} value={r.id} className="text-white text-xs">
                {r.name}{r.caliber ? ` (${r.caliber})` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <button
        onClick={handleOut}
        className="h-8 px-3 rounded text-xs font-bold bg-red-900/40 border border-red-800/50 text-red-300 hover:bg-red-800/60 transition-colors flex items-center gap-1">
        <ArrowUpCircle className="w-3.5 h-3.5" />Qty Out
      </button>
      <button
        onClick={handleIn}
        className="h-8 px-3 rounded text-xs font-bold bg-emerald-900/40 border border-emerald-800/50 text-emerald-300 hover:bg-emerald-800/60 transition-colors flex items-center gap-1">
        <ArrowDownCircle className="w-3.5 h-3.5" />Qty In
      </button>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function AmmoInventory({ loads, ammo, setAmmo, sessions = [], rifles = [] }: AmmoInventoryProps) {
  const [activeTab, setActiveTab] = useState<AmmoType>('factory');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [caliberFilter, setCaliberFilter] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);

  // Pre-log figures are saved to Supabase (per user), not this browser.
  const { onHandOffset: globalOffset, usedOffset: globalUsedOffset, loaded: offsetsLoaded, error: offsetError, saveOnHand, saveUsed } = useAmmoSettings();
  const [globalOffsetInput, setGlobalOffsetInput] = useState('');
  const [globalUsedOffsetInput, setGlobalUsedOffsetInput] = useState('');
  useEffect(() => { setGlobalOffsetInput(globalOffset > 0 ? String(globalOffset) : ''); }, [globalOffset]);
  useEffect(() => { setGlobalUsedOffsetInput(globalUsedOffset > 0 ? String(globalUsedOffset) : ''); }, [globalUsedOffset]);
  const commitOnHand = () => { const n = parseInt(globalOffsetInput); const v = isNaN(n) ? 0 : n; if (v !== globalOffset) saveOnHand(v); };
  const commitUsed = () => { const n = parseInt(globalUsedOffsetInput); const v = isNaN(n) ? 0 : n; if (v !== globalUsedOffset) saveUsed(v); };

  // Factory form state
  const [fBrand, setFBrand] = useState('');
  const [fName, setFName] = useState('');
  const [fCaliber, setFCaliber] = useState('');
  const [fBulletWeight, setFBulletWeight] = useState('');
  const [fBulletType, setFBulletType] = useState('');
  const [fLot, setFLot] = useState('');
  const [fStartingQty, setFStartingQty] = useState('');
  const [fPrice, setFPrice] = useState('');
  const [fNotes, setFNotes] = useState('');
  const [fThreshold, setFThreshold] = useState('');

  // Handload form state
  const [hLoadId, setHLoadId] = useState('');
  const [hStartingQty, setHStartingQty] = useState('');
  const [hDate, setHDate] = useState(new Date().toISOString().split('T')[0]);
  const [hLot, setHLot] = useState('');
  const [hNotes, setHNotes] = useState('');
  const [hThreshold, setHThreshold] = useState('');

  const resetForm = () => {
    setFBrand(''); setFName(''); setFCaliber(''); setFBulletWeight('');
    setFBulletType(''); setFLot(''); setFStartingQty(''); setFPrice(''); setFNotes(''); setFThreshold('');
    setHLoadId(''); setHStartingQty(''); setHDate(new Date().toISOString().split('T')[0]);
    setHLot(''); setHNotes(''); setHThreshold('');
    setIsAdding(false); setEditingId(null);
  };

  const populateForm = (item: AmmoItem) => {
    setEditingId(item.id);
    setActiveTab(item.type);
    setExpandedId(null);
    if (item.type === 'factory') {
      setFBrand(item.brand); setFName(item.name); setFCaliber(item.caliber);
      setFBulletWeight(item.bulletWeight); setFBulletType(item.bulletType);
      setFLot(item.lot); setFStartingQty(String(item.startingQuantity ?? item.quantity));
      setFPrice(item.pricePerRound); setFNotes(item.notes);
      setFThreshold(item.lowThreshold ? String(item.lowThreshold) : '');
    } else {
      setHLoadId(item.loadId); setHStartingQty(String(item.startingQuantity ?? item.quantity));
      setHDate(item.dateLoaded); setHLot(item.lot); setHNotes(item.notes);
      setHThreshold(item.lowThreshold ? String(item.lowThreshold) : '');
    }
    setIsAdding(true);
    setTimeout(() => document.getElementById('ammo-form-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const handleSave = () => {
    const id = editingId || Date.now().toString();
    const existingItem = ammo.find(a => a.id === id);
    let newItem: AmmoItem;

    if (activeTab === 'factory') {
      if (!fBrand || !fCaliber || !fStartingQty) return;
      newItem = {
        id, type: 'factory', brand: fBrand, name: fName, caliber: fCaliber,
        bulletWeight: fBulletWeight, bulletType: fBulletType, lot: fLot,
        startingQuantity: parseInt(fStartingQty) || 0,
        quantity: parseInt(fStartingQty) || 0,  // kept for compatibility
        pricePerRound: fPrice, notes: fNotes,
        lowThreshold: fThreshold ? parseInt(fThreshold) : undefined,
        transactions: (existingItem as FactoryAmmo)?.transactions ?? [],
        createdAt: existingItem?.createdAt ?? new Date().toISOString(),
      };
    } else {
      if (!hLoadId || !hStartingQty) return;
      newItem = {
        id, type: 'handload', loadId: hLoadId,
        startingQuantity: parseInt(hStartingQty) || 0,
        quantity: parseInt(hStartingQty) || 0,
        dateLoaded: hDate, lot: hLot, notes: hNotes,
        lowThreshold: hThreshold ? parseInt(hThreshold) : undefined,
        transactions: (existingItem as HandloadAmmo)?.transactions ?? [],
        createdAt: existingItem?.createdAt ?? new Date().toISOString(),
      };
    }

    if (editingId) {
      setAmmo(ammo.map(a => a.id === editingId ? newItem : a));
    } else {
      setAmmo([...ammo, newItem]);
    }
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this ammo entry?')) return;
    setAmmo(ammo.filter(a => a.id !== id));
  };

  const toggleArchive = (id: string) => {
    setAmmo((prev: AmmoItem[]) => prev.map(a =>
      a.id === id ? { ...a, archived: !a.archived } : a
    ));
  };

  const addTransaction = (itemId: string, tx: Omit<AmmoTransaction, 'id'>) => {
    const txWithId: AmmoTransaction = { ...tx, id: Date.now().toString() };
    setAmmo(prev => (prev as AmmoItem[]).map(a =>
      a.id === itemId
        ? { ...a, transactions: [...(a.transactions ?? []), txWithId] }
        : a
    ));
  };

  const deleteTransaction = (itemId: string, txId: string) => {
    setAmmo(prev => (prev as AmmoItem[]).map(a =>
      a.id === itemId
        ? { ...a, transactions: (a.transactions ?? []).filter(t => t.id !== txId) }
        : a
    ));
  };

  const getLoadDetails = (loadId: string) => {
    const load = loads.find(l => l.id === loadId);
    if (!load) return { projectile: 'Unknown Load', powder: '' };
    return {
      projectile: load.bulletId || 'Unknown Projectile',
      powder: load.charge ? `${load.charge} gr ${load.powderId || ''}`.trim() : (load.powderId || ''),
    };
  };

  const getRifleName = (rifleId?: string) => {
    if (!rifleId) return null;
    const r = rifles.find(r => r.id === rifleId);
    return r ? (r.name || `${r.caliber}`) : rifleId;
  };

  // ── Totals across all entries ────────────────────────────────────────────────
  const totals = useMemo(() => {
    const totalOnHand = ammo.reduce((sum, a) => sum + computeQuantity(a), 0) + globalOffset;
    const totalUsed = ammo.reduce((sum, a) => sum + computeRoundsUsed(a), 0) + globalUsedOffset;
    const factoryOnHand = ammo.filter(a => a.type === 'factory').reduce((sum, a) => sum + computeQuantity(a), 0);
    const handloadOnHand = ammo.filter(a => a.type === 'handload').reduce((sum, a) => sum + computeQuantity(a), 0);
    return { totalOnHand, totalUsed, factoryOnHand, handloadOnHand };
  }, [ammo, globalOffset, globalUsedOffset]);

  // Collect all unique calibers across both types for filter
  const allCalibers = useMemo(() => {
    const calibers = new Set<string>();
    ammo.forEach(a => {
      if (a.type === 'factory') calibers.add((a as FactoryAmmo).caliber);
      else {
        const load = loads.find(l => l.id === (a as HandloadAmmo).loadId);
        if (load?.bulletId) calibers.add(load.bulletId.split(' ')[0]); // best-effort caliber from bullet
      }
    });
    return Array.from(calibers).sort();
  }, [ammo, loads]);

  const factoryItems = ammo.filter(a => {
    if (a.type !== 'factory') return false;
    if (caliberFilter !== 'all' && (a as FactoryAmmo).caliber !== caliberFilter) return false;
    if (!showArchived && a.archived) return false;
    return true;
  }) as FactoryAmmo[];
  const handloadItems = ammo.filter(a => {
    if (a.type !== 'handload') return false;
    if (!showArchived && a.archived) return false;
    return true;
  }) as HandloadAmmo[];

  const archivedCount = ammo.filter(a => a.type === activeTab && a.archived).length;
  const activeItems = activeTab === 'factory' ? factoryItems : handloadItems;

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fmtDate = (iso?: string) => {
    if (!iso) return '—';
    try {
      const [y, m, d] = iso.split('-');
      const mo = months[parseInt(m) - 1];
      if (!mo) return iso;
      return `${mo} ${d}, ${y}`;
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Ammo Inventory" subtitle="Stock on hand, rounds used and every transaction." />
      {offsetError && <p className="text-xs text-red-400 border border-red-900/50 bg-red-950/30 rounded px-3 py-2">Pre-log figures could not be saved: {offsetError}. Run ammo_settings.sql in Supabase.</p>}

      {/* ── Global totals banner ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        {/* Total on hand */}
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Total On Hand</p>
          <p className="text-3xl font-mono font-bold text-amber-400">{totals.totalOnHand.toLocaleString()}<span className="text-sm text-amber-400 ml-1">rds</span></p>
          <div className="flex gap-3 text-xs text-slate-100 mt-1">
            <span><span className="text-slate-100">Factory:</span> {totals.factoryOnHand.toLocaleString()}</span>
            <span><span className="text-slate-100">Handload:</span> {totals.handloadOnHand.toLocaleString()}</span>
          </div>
          {/* Starting-point offset */}
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800">
            <span className="text-xs text-slate-100">Pre-log stock:</span>
            <input
              type="number"
              value={globalOffsetInput}
              onChange={e => setGlobalOffsetInput(e.target.value)}
              onBlur={commitOnHand}
              onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
              placeholder="0"
              disabled={!offsetsLoaded} className="w-20 text-xs font-mono text-white bg-slate-950 border border-slate-700 rounded px-2 py-1 focus:outline-none focus:border-amber-600"
            />
            <span className="text-xs text-slate-100">rds</span>
          </div>
        </div>
        {/* Total used */}
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Total Rounds Used</p>
          <p className="text-3xl font-mono font-bold text-amber-400">{totals.totalUsed.toLocaleString()}<span className="text-sm text-amber-400 ml-1">rds</span></p>
          <p className="text-xs text-slate-100 mt-1">Across all entries (qty-out transactions)</p>
          {/* Starting-point offset */}
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800">
            <span className="text-xs text-slate-100">Pre-log used:</span>
            <input
              type="number"
              value={globalUsedOffsetInput}
              onChange={e => setGlobalUsedOffsetInput(e.target.value)}
              onBlur={commitUsed}
              onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
              placeholder="0"
              disabled={!offsetsLoaded} className="w-20 text-xs font-mono text-white bg-slate-950 border border-slate-700 rounded px-2 py-1 focus:outline-none focus:border-amber-600"
            />
            <span className="text-xs text-slate-100">rds</span>
          </div>
        </div>
      </div>

      {/* ── Tab selector ─────────────────────────────────────────────────────── */}
      <div className="flex gap-1 bg-slate-900 rounded-md p-1 border border-slate-800 w-fit">
        {(['factory', 'handload'] as AmmoType[]).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-1.5 rounded text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === t ? 'text-slate-900' : 'text-slate-500 hover:text-white'}`}
            style={activeTab === t ? { backgroundColor: '#f59e0b' } : {}}>
            {t === 'factory' ? 'Factory' : 'Handloads'}
          </button>
        ))}
      </div>

      {/* ── Caliber filter (factory tab) ─────────────────────────────────────── */}
      {activeTab === 'factory' && allCalibers.length > 1 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">Caliber:</span>
          {(['all', ...allCalibers]).map(c => (
            <button key={c} onClick={() => setCaliberFilter(c)}
              className={`px-3 py-1 rounded text-xs font-semibold uppercase tracking-wide transition-colors border ${caliberFilter === c ? 'bg-amber-600 border-amber-600 text-white' : 'border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'}`}>
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
      )}

      {/* Add button + archived toggle */}
      <div className="flex items-center gap-2 flex-wrap">
        {!isAdding && activeItems.length > 0 && (
          <button onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors">
            <Plus className="w-3.5 h-3.5" />Add {activeTab === 'factory' ? 'Factory Ammo' : 'Handload Batch'}
          </button>
        )}
        {archivedCount > 0 && (
          <button onClick={() => setShowArchived(v => !v)}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors ${showArchived ? 'bg-slate-700 border-slate-500 text-white' : 'border-slate-700 text-slate-500 hover:text-slate-300 hover:border-slate-500'}`}>
            <Archive className="w-3.5 h-3.5" />
            {showArchived ? 'Hide' : 'Show'} archived ({archivedCount})
          </button>
        )}
      </div>

      {/* ── Add / Edit form ──────────────────────────────────────────────────── */}
      {isAdding && (
        <div id="ammo-form-top" className="relative p-4 bg-slate-900 border border-slate-700 rounded-md space-y-4">
          <CloseButton onClick={resetForm} label="Close form" />
          <div className="flex items-center justify-between pr-8">
            <h3 className="text-sm font-semibold text-white">{editingId ? 'Edit' : 'New'} {activeTab === 'factory' ? 'Factory Ammo' : 'Handload Batch'}</h3>
            {!editingId && (
              <div className="flex gap-1 bg-slate-800 rounded p-0.5">
                {(['factory', 'handload'] as AmmoType[]).map(t => (
                  <button key={t} onClick={() => setActiveTab(t)}
                    className={`px-3 py-1 rounded text-xs transition-colors ${activeTab === t ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                    {t === 'factory' ? 'Factory' : 'Handload'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeTab === 'handload' && loads.length === 0 && (
            <div className="flex items-start gap-2 p-3 bg-amber-950/30 border border-amber-900/50 rounded-md text-sm text-amber-300">
              <Package2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-400" />
              <span>No load recipes found. Go to <span className="font-semibold text-amber-400">Load Development → Load Recipes</span> to create one first.</span>
            </div>
          )}

          {activeTab === 'factory' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-slate-400 text-xs">Brand *</Label><Input value={fBrand} onChange={e => setFBrand(e.target.value)} placeholder="e.g. Federal" className="bg-slate-950 border-slate-700 text-white h-9" /></div>
              <div className="space-y-1"><Label className="text-slate-400 text-xs">Product Name</Label><Input value={fName} onChange={e => setFName(e.target.value)} placeholder="e.g. Gold Medal Match" className="bg-slate-950 border-slate-700 text-white h-9" /></div>
              <div className="space-y-1"><Label className="text-slate-400 text-xs">Caliber *</Label><Input value={fCaliber} onChange={e => setFCaliber(e.target.value)} placeholder="e.g. 6.5 Creedmoor" className="bg-slate-950 border-slate-700 text-white h-9" /></div>
              <div className="space-y-1"><Label className="text-slate-400 text-xs">Bullet Weight (gr)</Label><Input value={fBulletWeight} onChange={e => setFBulletWeight(e.target.value)} placeholder="e.g. 140" className="bg-slate-950 border-slate-700 text-white h-9" /></div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Bullet Type</Label>
                <Select value={fBulletType} onValueChange={setFBulletType}>
                  <SelectTrigger className="bg-slate-950 border-slate-700 text-white h-9"><SelectValue placeholder="Select type…" /></SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700 max-h-60 overflow-y-auto">
                    {BULLET_TYPES.map(t => <SelectItem key={t} value={t} className="text-white">{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label className="text-slate-400 text-xs">Lot Number</Label><Input value={fLot} onChange={e => setFLot(e.target.value)} placeholder="e.g. L12345" className="bg-slate-950 border-slate-700 text-white h-9" /></div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Starting Quantity (rounds) *</Label>
                <Input type="number" value={fStartingQty} onChange={e => setFStartingQty(e.target.value)} placeholder="e.g. 200" className="bg-slate-950 border-slate-700 text-white h-9" />
                <p className="text-xs text-slate-600">Set to your current stock — use the transaction log for all future changes.</p>
              </div>
              <div className="space-y-1"><Label className="text-slate-400 text-xs">Price per Round ($)</Label><Input type="number" step="0.01" value={fPrice} onChange={e => setFPrice(e.target.value)} placeholder="e.g. 1.25" className="bg-slate-950 border-slate-700 text-white h-9" /></div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Low Stock Warning (rds)</Label>
                <Input type="number" value={fThreshold} onChange={e => setFThreshold(e.target.value)} placeholder="e.g. 50" className="bg-slate-950 border-slate-700 text-white h-9" />
              </div>
              <div className="space-y-1 md:col-span-2"><Label className="text-slate-400 text-xs">Notes</Label><Input value={fNotes} onChange={e => setFNotes(e.target.value)} placeholder="Storage location, condition, etc." className="bg-slate-950 border-slate-700 text-white h-9" /></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1 md:col-span-2">
                <Label className="text-slate-400 text-xs">Load Recipe *</Label>
                <Select value={hLoadId} onValueChange={setHLoadId}>
                  <SelectTrigger className="bg-slate-950 border-slate-700 text-white h-9"><SelectValue placeholder="Select load recipe…" /></SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700 max-h-60 overflow-y-auto">
                    {loads.length === 0
                      ? <SelectItem value="_none" disabled className="text-slate-500">No load recipes found</SelectItem>
                      : loads.map(l => <SelectItem key={l.id} value={l.id} className="text-white">{l.charge}gr — {l.bulletId || ''} {l.powderId || ''}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Starting Quantity (rounds) *</Label>
                <Input type="number" value={hStartingQty} onChange={e => setHStartingQty(e.target.value)} placeholder="e.g. 100" className="bg-slate-950 border-slate-700 text-white h-9" />
                <p className="text-xs text-slate-600">Current stock when creating this batch.</p>
              </div>
              <div className="space-y-1"><Label className="text-slate-400 text-xs">Date Loaded</Label><Input type="date" value={hDate} onChange={e => setHDate(e.target.value)} className="bg-slate-950 border-slate-700 text-white h-9" /></div>
              <div className="space-y-1"><Label className="text-slate-400 text-xs">Lot / Batch Number</Label><Input value={hLot} onChange={e => setHLot(e.target.value)} placeholder="e.g. B001" className="bg-slate-950 border-slate-700 text-white h-9" /></div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Low Stock Warning (rds)</Label>
                <Input type="number" value={hThreshold} onChange={e => setHThreshold(e.target.value)} placeholder="e.g. 20" className="bg-slate-950 border-slate-700 text-white h-9" />
              </div>
              <div className="space-y-1 md:col-span-2"><Label className="text-slate-400 text-xs">Notes</Label><Input value={hNotes} onChange={e => setHNotes(e.target.value)} placeholder="Storage, annealed brass, etc." className="bg-slate-950 border-slate-700 text-white h-9" /></div>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button onClick={handleSave} className="bg-amber-600 hover:bg-amber-700 text-white">
              <Save className="w-4 h-4 mr-2" />{editingId ? 'Update' : 'Save'}
            </Button>
            <Button onClick={resetForm} variant="outline" className="border-slate-600 text-slate-400 hover:text-white hover:bg-slate-800">Cancel</Button>
          </div>
        </div>
      )}

      {/* ── Empty state ──────────────────────────────────────────────────────── */}
      {activeItems.length === 0 && !isAdding && (
        <EmptyState
          icon={Package2}
          title={`Add your first ${activeTab === 'factory' ? 'factory ammo' : 'handload batch'}`}
          text={activeTab === 'handload' && loads.length === 0 ? 'Create a load recipe in Load Development first, then add a batch here.' : 'Track stock on hand and every round in or out.'}
          action={(activeTab === 'factory' || loads.length > 0) ? (
            <button onClick={() => setIsAdding(true)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors">
              <Plus className="w-3.5 h-3.5" />Add {activeTab === 'factory' ? 'Factory Ammo' : 'Handload Batch'}
            </button>) : undefined}
        />
      )}

      {/* ── Item cards ───────────────────────────────────────────────────────── */}
      <div className="space-y-3">
        {activeItems.map(item => {
          const onHand = computeQuantity(item);
          const used = computeRoundsUsed(item);
          const received = computeRoundsReceived(item);
          const isLow = item.lowThreshold != null && onHand <= item.lowThreshold;
          const isExpanded = expandedId === item.id;

          return (
            <div key={item.id}
              className={`border rounded-md transition-colors ${item.archived ? 'bg-slate-950 border-slate-800/50 opacity-60' : isLow ? 'bg-slate-900 border-amber-700/60' : 'bg-slate-900 border-slate-800'}`}>
              {/* ── Lot number banner ───────────────────────────────────────── */}
              {(item.lot || (item.type === 'factory' && (item as FactoryAmmo).lot)) && (
                <div className="px-3 pt-2.5 pb-0 flex items-center gap-2">
                  <span className="text-xs font-black font-mono tracking-widest uppercase px-2.5 py-0.5 rounded"
                    style={{ color: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)', letterSpacing: '0.12em' }}>
                    Lot {item.type === 'factory' ? (item as FactoryAmmo).lot : (item as HandloadAmmo).lot}
                  </span>
                  {isLow && !item.archived && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-950/30 border border-amber-800/40 px-2 py-0.5 rounded">
                      <AlertTriangle className="w-3 h-3" />Low Stock
                    </span>
                  )}
                  {item.archived && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-800/50 border border-slate-700/40 px-2 py-0.5 rounded">
                      <Archive className="w-3 h-3" />Archived
                    </span>
                  )}
                </div>
              )}

              {/* Card header row */}
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {item.type === 'factory' ? (
                    <span className="text-xs font-bold font-mono px-2 py-0.5 rounded border flex-shrink-0"
                      style={{ color: '#94a3b8', borderColor: 'rgba(148,163,184,0.2)', backgroundColor: 'rgba(148,163,184,0.05)' }}>
                      {(item as FactoryAmmo).caliber}
                    </span>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    {item.type === 'factory' ? (
                      <>
                        <div className="text-sm font-medium text-white flex items-center gap-2">
                          {(item as FactoryAmmo).brand}{(item as FactoryAmmo).name ? ` — ${(item as FactoryAmmo).name}` : ''}
                          {isLow && !item.lot && <span title="Low stock"><AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" /></span>}
                        </div>
                        <div className="flex flex-wrap gap-x-3 text-xs mt-0.5 text-slate-500">
                          {(item as FactoryAmmo).bulletWeight && <span>{(item as FactoryAmmo).bulletWeight}gr</span>}
                          {(item as FactoryAmmo).bulletType && <span>{(item as FactoryAmmo).bulletType}</span>}
                          {item.notes && <span className="italic">{item.notes}</span>}
                        </div>
                      </>
                    ) : (() => {
                      const { projectile, powder } = getLoadDetails((item as HandloadAmmo).loadId);
                      return (
                        <>
                          <div className="text-xs text-slate-400 leading-snug">
                            <span className="text-slate-200">Projectile: </span><span className="text-white">{projectile}</span>
                          </div>
                          <div className="text-xs text-slate-400 leading-snug">
                            <span className="text-slate-200">Powder: </span><span className="text-white">{powder}</span>
                          </div>
                          {item.notes && <div className="text-xs text-slate-600 italic mt-0.5">{item.notes}</div>}
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* Stats + controls */}
                <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                  {/* Mini stat row */}
                  <div className="hidden sm:flex items-center gap-3 text-xs font-mono">
                    <span className="text-slate-200">In: <span className="text-emerald-400">{received.toLocaleString()}</span></span>
                    <span className="text-slate-200">Out: <span className="text-red-400">{used.toLocaleString()}</span></span>
                  </div>
                  {/* On hand badge */}
                  <div className={`text-center px-3 py-1 rounded border font-mono ${isLow ? 'border-amber-700/50 bg-amber-950/20 text-amber-400' : 'border-slate-700 bg-slate-950 text-white'}`}>
                    <div className="text-lg font-bold leading-none">{onHand.toLocaleString()}</div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-wider">on hand</div>
                  </div>
                  {/* Expand toggle */}
                  <button onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="p-1.5 text-slate-500 hover:text-amber-400 transition-colors">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  <button onClick={() => populateForm(item)} className="p-1.5 text-slate-500 hover:text-amber-400 transition-colors" title="Edit"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={() => toggleArchive(item.id)} className={`p-1.5 transition-colors ${item.archived ? 'text-amber-500 hover:text-amber-300' : 'text-slate-500 hover:text-amber-400'}`} title={item.archived ? 'Unarchive' : 'Archive'}>
                    {item.archived ? <ArchiveRestore className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-1.5 text-slate-500 hover:text-red-400 transition-colors" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>


              {/* ── Expanded: transaction log ────────────────────────────────── */}
              {isExpanded && (
                <div className="border-t border-slate-800 p-3 space-y-3">
                  {/* Summary row */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-slate-950 rounded border border-slate-800">
                      <p className="text-xs text-slate-500">Starting Qty</p>
                      <p className="text-lg font-mono font-bold text-white">{(item.startingQuantity ?? 0).toLocaleString()}</p>
                    </div>
                    <div className="p-2 bg-slate-950 rounded border border-slate-800 flex flex-col items-center gap-1">
                      <p className="text-xs text-slate-500">Total In</p>
                      <p className="text-lg font-mono font-bold text-emerald-400">+{received.toLocaleString()}</p>
                      {received > 0 && (
                        <button
                          onClick={() => { if (confirm('Clear all Qty In transactions for this lot?')) setAmmo((prev: AmmoItem[]) => prev.map(a => a.id === item.id ? { ...a, transactions: (a.transactions ?? []).filter(t => t.type !== 'in') } : a)); }}
                          className="text-[10px] text-slate-600 hover:text-red-400 transition-colors leading-none">
                          clear
                        </button>
                      )}
                    </div>
                    <div className="p-2 bg-slate-950 rounded border border-slate-800 flex flex-col items-center gap-1">
                      <p className="text-xs text-slate-500">Total Out</p>
                      <p className="text-lg font-mono font-bold text-red-400">−{used.toLocaleString()}</p>
                      {used > 0 && (
                        <button
                          onClick={() => { if (confirm('Clear all Qty Out transactions for this lot?')) setAmmo((prev: AmmoItem[]) => prev.map(a => a.id === item.id ? { ...a, transactions: (a.transactions ?? []).filter(t => t.type !== 'out') } : a)); }}
                          className="text-[10px] text-slate-600 hover:text-red-400 transition-colors leading-none">
                          clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ── Handload recipe details ──────────────────────────── */}
                  {item.type === 'handload' && (() => {
                    const load = loads.find(l => l.id === (item as HandloadAmmo).loadId);
                    if (!load) return null;
                    const fields: { label: string; value: string | number | undefined }[] = [
                      { label: 'Projectile', value: load.bulletId },
                      { label: 'Powder', value: load.powderId },
                      { label: 'Charge', value: load.charge ? `${load.charge} gr` : undefined },
                      { label: 'Case', value: load.caseId },
                      { label: 'Primer', value: load.primerId },
                      { label: 'OAL', value: load.oal ? `${load.oal}"` : undefined },
                      { label: 'CBTO', value: load.cbto ? `${load.cbto}"` : undefined },
                      { label: 'From Lands', value: load.distanceFromLands ? `${load.distanceFromLands}"` : undefined },
                      { label: 'Neck Tension', value: load.neckTensionIn ? `${load.neckTensionIn}"` : undefined },
                    ].filter(f => f.value !== undefined && f.value !== '' && f.value !== null);
                    return (
                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-md">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Load Recipe</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1">
                          {fields.map(f => (
                            <div key={f.label} className="flex items-baseline gap-1.5 text-xs">
                              <span className="text-slate-600 shrink-0">{f.label}:</span>
                              <span className="text-slate-300 font-medium">{String(f.value)}</span>
                            </div>
                          ))}
                        </div>
                        {load.notes && <p className="text-xs text-slate-600 italic mt-2">{load.notes}</p>}
                      </div>
                    );
                  })()}

                  {/* Log new transaction */}
                  <TxForm rifles={rifles} onAdd={tx => addTransaction(item.id, tx)} />

                  {/* Transaction history */}
                  {(item.transactions ?? []).length > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">History</p>
                      {[...(item.transactions ?? [])].reverse().map(tx => (
                        <div key={tx.id}
                          className="flex items-center justify-between py-1.5 px-2 rounded bg-slate-950 border border-slate-800 text-xs">
                          <div className="flex items-center gap-3">
                            <span className={`font-bold font-mono w-6 text-center ${tx.type === 'in' ? 'text-emerald-400' : 'text-red-400'}`}>
                              {tx.type === 'in' ? '+' : '−'}
                            </span>
                            <span className="font-mono text-white">{tx.quantity.toLocaleString()}</span>
                            <span className="text-slate-500">{fmtDate(tx.date)}</span>
                            {tx.barrelId && <span className="text-slate-400">· {getRifleName(tx.barrelId) ?? tx.barrelId}</span>}
                            {tx.notes && <span className="text-slate-600 italic">{tx.notes}</span>}
                          </div>
                          <button onClick={() => deleteTransaction(item.id, tx.id)}
                            className="text-slate-700 hover:text-red-400 transition-colors ml-2">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {(item.transactions ?? []).length === 0 && (
                    <p className="text-xs text-slate-600 text-center py-2">No transactions yet — use the form above to log rounds in or out.</p>
                  )}

                  {/* Session linkage */}
                  {(() => {
                    const linked = sessions.filter(s => (s as any).ammoUsageId === item.id || (s as any).ammoId === item.id);
                    if (linked.length === 0) return null;
                    return (
                      <div className="space-y-1 pt-1 border-t border-slate-800">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Linked Range Sessions</p>
                        {linked.map(s => {
                          const shotsFired = (s as any).shotsFired ?? s.groups.reduce((g: number, gr: any) => g + (gr.rounds ?? 0), 0);
                          const rifle = rifles.find(r => r.id === s.rifleId);
                          const dateStr = s.date ? fmtDate(s.date.split('T')[0]) : '—';
                          return (
                            <div key={s.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-slate-950 border border-slate-800 text-xs">
                              <div className="flex items-center gap-3">
                                <span className="text-slate-400">{dateStr}</span>
                                {rifle && <span className="text-slate-500">· {rifle.name || rifle.caliber}</span>}
                                {s.location && <span className="text-slate-600 italic">{s.location}</span>}
                              </div>
                              <span className="font-mono text-red-400">−{Number(shotsFired).toLocaleString()} rds</span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
