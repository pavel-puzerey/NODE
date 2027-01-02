import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Plus, Edit, Trash2, Save, X, Camera, ChevronDown, ChevronUp, Circle } from 'lucide-react';
import { Rifle, Barrel } from '../types';
import { generateId } from '../utils/id';
import { useToast } from './ui/toast';
import { CloseButton } from './ui/CloseButton';
import { AutoInput } from './ui/AutoInput';
import { CALIBERS, TRIGGERS, CHASSIS, FACTORY_BOLT, FACTORY_GAS, ACTIONS_BOLT, ACTIONS_GAS, BARREL_BRANDS, BARREL_TWIST, BARREL_CONTOURS, BARREL_MATERIALS, BARREL_THREADING } from '../data/autofill';

// ── Shared warm class strings ─────────────────────────────────────────────────
const INPUT_CLS  = 'bg-[#201e1b] border-[#2a2520] text-[#C9A84C] placeholder:text-[#4a4238]';
const SELECT_CLS = 'w-full h-9 rounded-md text-sm px-3 appearance-none bg-[#201e1b] border border-[#2a2520] text-[#C9A84C] focus:outline-none focus:border-amber-700/60 focus:shadow-none';
const LABEL_CLS  = 'text-[#786040] text-xs tracking-wide';

// ── Rifle shared fields ───────────────────────────────────────────────────────
interface RifleFieldsProps {
  data: Partial<Rifle>;
  onChange: (field: keyof Rifle, value: string | number) => void;
}

// A factory rifle is stored with chassis "Factory", so no separate stock or chassis is asked for.
const FACTORY = 'Factory';
const isFactoryBuild = (d: Partial<Rifle>) => (d.chassis || '').trim().toLowerCase() === FACTORY.toLowerCase();

const SharedFields = ({ data, onChange }: RifleFieldsProps) => {
  const factory = isFactoryBuild(data);
  const gas = (data as any).rifleType === 'gas';
  return (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Build</Label>
      <select value={factory ? 'factory' : 'custom'} onChange={(e) => onChange('chassis', e.target.value === 'factory' ? FACTORY : '')} className={SELECT_CLS} aria-label="Factory or custom build">
        <option value="custom">Custom build</option>
        <option value="factory">Factory rifle</option>
      </select>
    </div>
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Caliber</Label>
      <AutoInput value={data.caliber || ''} onChange={(v) => onChange('caliber', v)} options={CALIBERS} className={INPUT_CLS} placeholder="6.5 Creedmoor" />
    </div>
    <div className={`space-y-1 ${factory ? 'md:col-span-2' : ''}`}>
      <Label className={LABEL_CLS}>{factory ? 'Make & Model' : 'Action / Model'}</Label>
      <AutoInput value={data.action || ''} onChange={(v) => onChange('action', v)} className={INPUT_CLS}
        options={factory ? (gas ? FACTORY_GAS : FACTORY_BOLT).map(f => f.name) : (gas ? ACTIONS_GAS : ACTIONS_BOLT)}
        onPick={(v) => {
          if (!factory || data.caliber) return;
          const hit = (gas ? FACTORY_GAS : FACTORY_BOLT).find(f => f.name === v);
          if (hit?.cal?.[0]) onChange('caliber', hit.cal[0]);
        }}
        placeholder={factory ? (gas ? 'Ruger SFAR' : 'Tikka T3x TAC A1') : (gas ? 'CMMG Resolute' : 'Zermatt Origin')} />
    </div>
    {!factory && (
      <div className="space-y-1">
        <Label className={LABEL_CLS}>Chassis / Stock</Label>
        <AutoInput value={data.chassis || ''} onChange={(v) => onChange('chassis', v)} options={CHASSIS} className={INPUT_CLS} placeholder={gas ? 'Magpul PRS' : 'MDT ACC Elite'} />
      </div>
    )}
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Trigger</Label>
      <AutoInput value={data.trigger || ''} onChange={(v) => onChange('trigger', v)} options={TRIGGERS} className={INPUT_CLS}
        placeholder={factory ? 'Factory trigger, or the one fitted' : (gas ? 'Geissele SSA-E' : 'TriggerTech Diamond')} />
    </div>
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Trigger Weight (lbs)</Label>
      <Input type="number" step="0.1" value={(data as any).triggerWeightLbs || ''} onChange={(e) => onChange('triggerWeightLbs' as any, parseFloat(e.target.value))} className={INPUT_CLS} placeholder="2.5" />
    </div>
  </div>
  );
};

const GasFields = ({ data, onChange }: RifleFieldsProps) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Gas System Length</Label>
      <select value={(data as any).gasSystemLength || ''} onChange={(e) => onChange('gasSystemLength' as any, e.target.value)} className={SELECT_CLS}>
        <option value="">Select…</option>
        <option>Pistol</option><option>Carbine</option><option>Mid-length</option><option>Rifle</option>
      </select>
    </div>
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Gas Block Type</Label>
      <select value={(data as any).gasBlockType || ''} onChange={(e) => onChange('gasBlockType' as any, e.target.value)} className={SELECT_CLS}>
        <option value="">Select…</option>
        <option>Low-profile</option><option>Standard</option><option>Adjustable</option>
      </select>
    </div>
    <div className="space-y-1">
      <Label className={LABEL_CLS}>BCG Type</Label>
      <Input value={(data as any).bcgType || ''} onChange={(e) => onChange('bcgType' as any, e.target.value)} className={INPUT_CLS} placeholder="e.g. BCM Enhanced, Nickel Boron" />
    </div>
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Buffer Type</Label>
      <select value={(data as any).bufferType || ''} onChange={(e) => onChange('bufferType' as any, e.target.value)} className={SELECT_CLS}>
        <option value="">Select…</option>
        <option>Carbine</option><option>H</option><option>H2</option><option>H3</option><option>Rifle</option><option>LUTH-AR MBA</option>
      </select>
    </div>
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Buffer Spring</Label>
      <Input value={(data as any).bufferSpring || ''} onChange={(e) => onChange('bufferSpring' as any, e.target.value)} className={INPUT_CLS} placeholder="e.g. Sprinco Silver" />
    </div>
    <div className="space-y-1">
      <Label className={LABEL_CLS}>Handguard</Label>
      <Input value={(data as any).handguard || ''} onChange={(e) => onChange('handguard' as any, e.target.value)} className={INPUT_CLS} placeholder="e.g. Midwest Industries 15in M-LOK" />
    </div>
  </div>
);

// ── Barrel form ───────────────────────────────────────────────────────────────
interface BarrelFormData {
  brand: string; length: string; twist: string; contour: string;
  material: string; threading: string; installedDate: string;
  barrelLifeRounds: string; roundOffset: string; notes: string;
}

const EMPTY_BARREL: BarrelFormData = {
  brand: '', length: '', twist: '', contour: '', material: '',
  threading: '', installedDate: new Date().toISOString().split('T')[0],
  barrelLifeRounds: '', roundOffset: '', notes: '',
};

function BarrelForm({ initial, onSave, onCancel, label }: {
  initial?: BarrelFormData;
  onSave: (d: BarrelFormData) => void;
  onCancel: () => void;
  label: string;
}) {
  const [d, setD] = useState<BarrelFormData>(initial ?? EMPTY_BARREL);
  const set = (k: keyof BarrelFormData, v: string) => setD(prev => ({ ...prev, [k]: v }));

  return (
    <div className="p-4 rounded-md border space-y-3" style={{ backgroundColor: '#111110', borderColor: '#2a2520' }}>
      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A84C' }}>{label}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Brand *</Label>
          <AutoInput value={d.brand} onChange={v => set('brand', v)} options={BARREL_BRANDS} className={INPUT_CLS} placeholder="e.g. Bartlein, Proof Research" />
        </div>
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Length (in) *</Label>
          <Input type="number" step="0.5" value={d.length} onChange={e => set('length', e.target.value)} className={INPUT_CLS} placeholder="e.g. 24" />
        </div>
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Twist Rate</Label>
          <AutoInput value={d.twist} onChange={v => set('twist', v)} options={BARREL_TWIST} className={INPUT_CLS} placeholder='e.g. 1:8"' />
        </div>
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Contour</Label>
          <AutoInput value={d.contour} onChange={v => set('contour', v)} options={BARREL_CONTOURS} className={INPUT_CLS} placeholder="e.g. Sendero, Palma, M24" />
        </div>
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Material</Label>
          <AutoInput value={d.material} onChange={v => set('material', v)} options={BARREL_MATERIALS} className={INPUT_CLS} placeholder="e.g. 416R SS, Carbon Fibre" />
        </div>
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Threading</Label>
          <AutoInput value={d.threading} onChange={v => set('threading', v)} options={BARREL_THREADING} className={INPUT_CLS} placeholder="e.g. 5/8-24, 3/4-24" />
        </div>
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Installed Date</Label>
          <Input type="date" value={d.installedDate} onChange={e => set('installedDate', e.target.value)} className={INPUT_CLS} />
        </div>
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Barrel Life Warning (rounds)</Label>
          <Input type="number" value={d.barrelLifeRounds} onChange={e => set('barrelLifeRounds', e.target.value)} className={INPUT_CLS} placeholder="e.g. 2500" />
        </div>
        <div className="space-y-1">
          <Label className={LABEL_CLS}>Pre-log Rounds Fired</Label>
          <Input type="number" value={d.roundOffset} onChange={e => set('roundOffset', e.target.value)} className={INPUT_CLS} placeholder="Rounds fired before tracking" />
        </div>
        <div className="space-y-1 md:col-span-2">
          <Label className={LABEL_CLS}>Notes</Label>
          <Input value={d.notes} onChange={e => set('notes', e.target.value)} className={INPUT_CLS} placeholder="Chambering, finish, special work, etc." />
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button onClick={() => { if (!d.brand || !d.length) return; onSave(d); }}
          className="bg-amber-600 hover:bg-amber-700 text-white">
          <Save className="w-4 h-4 mr-2" />Save Barrel
        </Button>
        <Button onClick={onCancel} variant="outline" className="border-[#2a2520] text-[#786040] hover:text-[#C9A84C] hover:bg-[#191816]">Cancel</Button>
      </div>
    </div>
  );
}

// ── Barrel list inside expanded rifle card ────────────────────────────────────
function BarrelTracker({ rifle, onUpdateBarrels, roundCountMap, txRoundMap = {} }: {
  rifle: Rifle;
  onUpdateBarrels: (barrels: Barrel[]) => void;
  roundCountMap: Record<string, number>;
  txRoundMap?: Record<string, number>;
}) {
  const [addingBarrel, setAddingBarrel] = useState(false);
  const [editingBarrelId, setEditingBarrelId] = useState<string | null>(null);
  const [showRetired, setShowRetired] = useState(false);

  const barrels = rifle.barrels ?? [];
  const activeBarrel = barrels.find(b => b.active && !b.retired) ?? null;
  const retiredBarrels = barrels.filter(b => b.retired);

  const addBarrel = (d: BarrelFormData, makeActive: boolean) => {
    const newBarrel: Barrel = {
      id: generateId(), rifleId: rifle.id,
      brand: d.brand, length: parseFloat(d.length) || 0,
      twist: d.twist || undefined, contour: d.contour || undefined,
      material: d.material || undefined, threading: d.threading || undefined,
      installedDate: d.installedDate || undefined,
      barrelLifeRounds: d.barrelLifeRounds ? parseInt(d.barrelLifeRounds) : undefined,
      roundOffset: d.roundOffset ? parseInt(d.roundOffset) : undefined,
      notes: d.notes || undefined,
      active: makeActive, retired: false,
      createdAt: new Date().toISOString(),
    };
    // If making active, retire the current active barrel
    const updated = barrels.map(b =>
      b.active && !b.retired && makeActive
        ? { ...b, active: false, retired: true, retiredDate: new Date().toISOString().split('T')[0] }
        : b
    );
    onUpdateBarrels([...updated, newBarrel]);
    setAddingBarrel(false);
  };

  const updateBarrel = (id: string, d: BarrelFormData) => {
    onUpdateBarrels(barrels.map(b => b.id !== id ? b : {
      ...b,
      brand: d.brand, length: parseFloat(d.length) || 0,
      twist: d.twist || undefined, contour: d.contour || undefined,
      material: d.material || undefined, threading: d.threading || undefined,
      installedDate: d.installedDate || undefined,
      barrelLifeRounds: d.barrelLifeRounds ? parseInt(d.barrelLifeRounds) : undefined,
      roundOffset: d.roundOffset ? parseInt(d.roundOffset) : undefined,
      notes: d.notes || undefined,
    }));
    setEditingBarrelId(null);
  };

  const retireBarrel = (id: string) => {
    if (!confirm('Retire this barrel? It will be archived. You can restore it at any time.')) return;
    onUpdateBarrels(barrels.map(b =>
      b.id === id ? { ...b, active: false, retired: true, retiredDate: new Date().toISOString().split('T')[0] } : b
    ));
  };

  const unretireBarrel = (id: string) => {
    // If there's already an active barrel, ask before swapping
    const hasActive = barrels.some(b => b.active && !b.retired && b.id !== id);
    if (hasActive && !confirm('This will retire the current active barrel and restore this one as active. Continue?')) return;
    onUpdateBarrels(barrels.map(b => {
      if (b.id === id) return { ...b, active: true, retired: false, retiredDate: undefined };
      if (b.active && !b.retired) return { ...b, active: false, retired: true, retiredDate: new Date().toISOString().split('T')[0] };
      return b;
    }));
  };

  const toggleRetired = (barrel: Barrel) => {
    if (barrel.retired) {
      unretireBarrel(barrel.id);
    } else {
      retireBarrel(barrel.id);
    }
  };

  const deleteBarrel = (id: string) => {
    if (!confirm('Permanently delete this barrel record?')) return;
    onUpdateBarrels(barrels.filter(b => b.id !== id));
  };

  const toFormData = (b: Barrel): BarrelFormData => ({
    brand: b.brand, length: String(b.length), twist: b.twist ?? '',
    contour: b.contour ?? '', material: b.material ?? '', threading: b.threading ?? '',
    installedDate: b.installedDate ?? '',
    barrelLifeRounds: b.barrelLifeRounds ? String(b.barrelLifeRounds) : '',
    roundOffset: b.roundOffset ? String(b.roundOffset) : '',
    notes: b.notes ?? '',
  });

  const fmtDate = (iso?: string) => {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    const mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(m)-1];
    return `${mo} ${d}, ${y}`;
  };

  const renderBarrel = (barrel: Barrel) => {
    const isRetired = barrel.retired;
    // Active barrel: use session rounds, but treat roundOffset as a floor
    // so pre-log rounds don't double-count once sessions cover them.
    const sessionRounds = barrel.active && !barrel.retired ? roundCountMap[rifle.id] ?? 0 : 0;
    const rounds = Math.max(sessionRounds, barrel.roundOffset ?? 0) + (barrel.active && !barrel.retired ? (txRoundMap[rifle.id] ?? 0) : 0);
    const threshold = barrel.barrelLifeRounds;
    const pct = threshold ? rounds / threshold : null;
    const warn = pct !== null && pct >= 0.8;
    const critical = pct !== null && pct >= 1;

    if (editingBarrelId === barrel.id) {
      return (
        <BarrelForm
          key={barrel.id}
          initial={toFormData(barrel)}
          onSave={d => updateBarrel(barrel.id, d)}
          onCancel={() => setEditingBarrelId(null)}
          label="Edit Barrel"
        />
      );
    }

    return (
      <div key={barrel.id} className={`p-3 rounded-md border text-xs space-y-2 ${isRetired ? 'opacity-50' : ''}`}
        style={{ backgroundColor: '#0e0d0b', borderColor: isRetired ? '#1e1c19' : '#2a2520' }}>
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleRetired(barrel)}
                title={isRetired ? 'Click to restore as active' : 'Click to retire this barrel'}
                className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded transition-opacity hover:opacity-70 cursor-pointer"
                style={isRetired
                  ? { color: '#8a7a6a', backgroundColor: '#191816', border: '1px solid #2a2520' }
                  : { color: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)' }
                }>
                {isRetired ? 'Retired ↺' : <><Circle className="w-1.5 h-1.5 fill-current" />Active</>}
              </button>
              <span className="font-semibold" style={{ color: '#C9A84C' }}>{barrel.brand}</span>
              {barrel.length > 0 && <span style={{ color: '#c4b090' }}>{barrel.length}"</span>}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-0.5" style={{ color: '#c4b090' }}>
              {barrel.twist    && <span><span style={{ color: '#8a7a6a' }}>Twist: </span>{barrel.twist}</span>}
              {barrel.contour  && <span><span style={{ color: '#8a7a6a' }}>Contour: </span>{barrel.contour}</span>}
              {barrel.material && <span><span style={{ color: '#8a7a6a' }}>Material: </span>{barrel.material}</span>}
              {barrel.threading && <span><span style={{ color: '#8a7a6a' }}>Thread: </span>{barrel.threading}</span>}
              {barrel.installedDate && <span><span style={{ color: '#8a7a6a' }}>Installed: </span>{fmtDate(barrel.installedDate)}</span>}
              {barrel.retiredDate   && <span><span style={{ color: '#8a7a6a' }}>Retired: </span>{fmtDate(barrel.retiredDate)}</span>}
              {barrel.notes && <span className="italic">{barrel.notes}</span>}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span style={{ color: critical ? '#ef4444' : warn ? '#f59e0b' : '#8a7a6a' }}>
                {rounds.toLocaleString()} rounds fired
                {barrel.roundOffset ? <span style={{ color: '#8a7a6a' }}> ({barrel.roundOffset.toLocaleString()} pre-log)</span> : null}
              </span>
              {threshold && (
                <>
                  <div className="flex-1 max-w-[120px] h-1 rounded-full overflow-hidden" style={{ backgroundColor: '#2a2520' }}>
                    <div className="h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, (pct ?? 0) * 100)}%`, backgroundColor: critical ? '#ef4444' : warn ? '#f59e0b' : '#3a3228' }} />
                  </div>
                  <span style={{ color: '#8a7a6a' }}>{threshold.toLocaleString()} limit</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={() => setEditingBarrelId(barrel.id)} className="p-1 hover:text-amber-400 transition-colors" style={{ color: '#8a7a6a' }} title="Edit barrel">
              <Edit className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => deleteBarrel(barrel.id)} className="p-1 hover:text-red-400 transition-colors" style={{ color: '#8a7a6a' }} title="Delete barrel">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="border-t pt-3 mt-1 space-y-2" style={{ borderColor: '#2a2520' }}>
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#c4b090' }}>Barrel Tracker</p>
        {!addingBarrel && (
          <button onClick={() => setAddingBarrel(true)}
            className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded border transition-colors"
            style={{ color: '#c4b090', borderColor: '#2a2520', backgroundColor: '#191816' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#C9A84C'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#c4b090'}>
            <Plus className="w-3 h-3" />{activeBarrel ? 'Add / Replace Barrel' : 'Add Barrel'}
          </button>
        )}
      </div>

      {addingBarrel && (
        <div className="space-y-2">
          <BarrelForm
            onSave={d => addBarrel(d, true)}
            onCancel={() => setAddingBarrel(false)}
            label={activeBarrel ? 'New Barrel (will retire current)' : 'Add Barrel'}
          />
        </div>
      )}

      {/* Active barrel */}
      {activeBarrel && renderBarrel(activeBarrel)}
      {!activeBarrel && !addingBarrel && (
        <p className="text-xs py-2 text-center" style={{ color: '#8a7a6a' }}>No active barrel — add one above.</p>
      )}

      {/* Retired barrels */}
      {retiredBarrels.length > 0 && (
        <div>
          <button onClick={() => setShowRetired(v => !v)}
            className="flex items-center gap-1 text-[10px] transition-colors mb-1"
            style={{ color: '#8a7a6a' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#C9A84C'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#8a7a6a'}>
            {showRetired ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {showRetired ? 'Hide' : 'Show'} retired barrels ({retiredBarrels.length})
          </button>
          {showRetired && (
            <div className="space-y-2">
              {retiredBarrels.map(b => renderBarrel(b))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
interface RifleManagerProps {
  rifles: Rifle[];
  setRifles: (rifles: Rifle[] | ((prev: Rifle[]) => Rifle[])) => void;
  sessions?: any[];
  ammo?: any[];
}

export function RifleManager({ rifles, setRifles, sessions = [], ammo = [] }: RifleManagerProps) {
  const toast = useToast();
  const [isAdding,        setIsAdding]        = useState(false);
  const [photoUploading,  setPhotoUploading]  = useState(false);
  const [hoveredRifleId,  setHoveredRifleId]  = useState<string | null>(null);
  const [rifleTypeFilter, setRifleTypeFilter] = useState<'bolt' | 'gas'>('bolt');
  const [rifleImages,     setRifleImages]     = useState<Record<string, string>>({});
  const [newRifleImage,   setNewRifleImage]   = useState('');
  const [editingId,       setEditingId]       = useState<string | null>(null);
  const [editForm,        setEditForm]        = useState<Partial<Rifle>>({});
  const [expandedId,      setExpandedId]      = useState<string | null>(null);
  const [addingBarrelOnNew, setAddingBarrelOnNew] = useState(false);
  const [newBarrelForm,   setNewBarrelForm]   = useState<BarrelFormData>(EMPTY_BARREL);
  const [newRifle,        setNewRifle]        = useState<Partial<Rifle>>({
    action: '', caliber: '', barrelBrand: '', barrelLength: 0, chassis: '', trigger: '', barrels: [],
  });

  useEffect(() => {
    const loadPhotos = async () => {
      const imgs: Record<string, string> = {};
      for (const rifle of rifles) {
        const path = `rifle-photos/${rifle.id}.jpg`;
        const { data } = supabase.storage.from('rifle-photos').getPublicUrl(path);
        if (data?.publicUrl) {
          try {
            const res = await fetch(data.publicUrl, { method: 'HEAD' });
            if (res.ok) imgs[rifle.id] = data.publicUrl + '?t=' + Date.now();
          } catch {}
        }
      }
      setRifleImages(imgs);
    };
    if (rifles.length > 0) loadPhotos();
  }, [rifles.map(r => r.id).join(',')]);

  const uploadPhoto = async (rifleId: string, dataUrl: string): Promise<string | null> => {
    setPhotoUploading(true);
    try {
      const base64 = dataUrl.split(',')[1];
      const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
      const { error } = await supabase.storage
        .from('rifle-photos')
        .upload(`rifle-photos/${rifleId}.jpg`, bytes, { contentType: 'image/jpeg', upsert: true });
      if (error) { console.error('Photo upload error:', error); return null; }
      const { data } = supabase.storage.from('rifle-photos').getPublicUrl(`rifle-photos/${rifleId}.jpg`);
      return data.publicUrl + '?t=' + Date.now();
    } finally {
      setPhotoUploading(false);
    }
  };

  const deletePhoto = async (rifleId: string) => {
    await supabase.storage.from('rifle-photos').remove([`rifle-photos/${rifleId}.jpg`]);
    setRifleImages(prev => { const n = { ...prev }; delete n[rifleId]; return n; });
  };

  const handleAdd = () => {
    if (!newRifle.caliber || !newRifle.action) { toast('Caliber and action are required.', 'error'); return; }
    const rifleId = generateId();
    // Build first barrel from form if provided
    const barrels: Barrel[] = [];
    if (addingBarrelOnNew && newBarrelForm.brand && newBarrelForm.length) {
      barrels.push({
        id: generateId(), rifleId,
        brand: newBarrelForm.brand, length: parseFloat(newBarrelForm.length) || 0,
        twist: newBarrelForm.twist || undefined, contour: newBarrelForm.contour || undefined,
        material: newBarrelForm.material || undefined, threading: newBarrelForm.threading || undefined,
        installedDate: newBarrelForm.installedDate || undefined,
        barrelLifeRounds: newBarrelForm.barrelLifeRounds ? parseInt(newBarrelForm.barrelLifeRounds) : undefined,
        notes: newBarrelForm.notes || undefined,
        active: true, retired: false,
        createdAt: new Date().toISOString(),
      });
    }
    const rifle: Rifle = {
      id: rifleId, userId: 'local',
      action: newRifle.action!, caliber: newRifle.caliber!,
      barrelBrand: barrels[0]?.brand ?? newRifle.barrelBrand ?? '',
      barrelLength: barrels[0]?.length ?? newRifle.barrelLength ?? 0,
      chassis: newRifle.chassis || '', trigger: newRifle.trigger || '',
      barrels, rifleType: rifleTypeFilter, createdAt: new Date().toISOString(),
    } as any;
    setRifles([...rifles, rifle]);
    toast('Rifle added');
    if (newRifleImage) uploadPhoto(rifle.id, newRifleImage).then(url => { if (url) setRifleImages(p => ({ ...p, [rifle.id]: url })); });
    setNewRifle({ action: '', caliber: '', barrelBrand: '', barrelLength: 0, chassis: '', trigger: '', barrels: [] });
    setNewBarrelForm(EMPTY_BARREL);
    setAddingBarrelOnNew(false);
    setIsAdding(false);
    setNewRifleImage('');
  };

  const startEdit  = (rifle: Rifle) => { setEditingId(rifle.id); setEditForm({ ...rifle }); setExpandedId(null); };
  const cancelEdit = () => { setEditingId(null); setEditForm({}); };
  const saveEdit   = () => {
    if (!editingId) return;
    setRifles(rifles.map(r => r.id === editingId ? { ...r, ...editForm } as Rifle : r));
    const pendingImg = (editForm as any).__pendingPhoto;
    if (pendingImg) {
      const id = editingId;
      uploadPhoto(id, pendingImg).then(url => { if (url) setRifleImages(p => ({ ...p, [id]: url })); });
    }
    setEditingId(null); setEditForm({});
  };

  const deleteRifle = (id: string) => {
    if (confirm('Delete this rifle?')) setRifles(rifles.filter(r => r.id !== id));
  };

  const updateBarrels = (rifleId: string, barrels: Barrel[]) => {
    setRifles((prev: Rifle[]) => prev.map(r => r.id === rifleId ? { ...r, barrels } : r));
  };

  // Round count per rifle — sum shotsFired from all sessions for that rifle.
  // This includes both factory ammo sessions (ammoUsageId set) and handload sessions.
  // Barrel life is driven by ammo consumption recorded in range sessions.
  const roundCountMap: Record<string, number> = {};
  sessions.forEach((s: any) => {
    if (!s.rifleId) return;
    const rounds = (s as any).shotsFired
      ?? (s.groups || []).reduce((sum: number, g: any) => sum + (g.rounds || 0), 0);
    roundCountMap[s.rifleId] = (roundCountMap[s.rifleId] || 0) + rounds;
  });
  // Qty Out transactions logged in Ammo Inventory against a rifle. These are
  // added on top of the session/pre-log figure.
  const txRoundMap: Record<string, number> = {};
  ammo.forEach((a: any) => {
    (a.transactions ?? []).forEach((t: any) => {
      if (t.type !== 'out' || !t.barrelId) return;
      txRoundMap[t.barrelId] = (txRoundMap[t.barrelId] || 0) + (Number(t.quantity) || 0);
    });
  });

  const photoInput = (onLoad: (dataUrl: string) => void, onClick?: () => void) => (
    <input type="file" accept="image/*" className="hidden"
      onClick={onClick ? (e) => { (e.target as HTMLInputElement).value = ''; onClick(); } : undefined}
      onChange={(e) => {
        const file = e.target.files?.[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => onLoad(ev.target?.result as string);
        reader.readAsDataURL(file);
      }} />
  );

  const visibleRifles = rifles.filter(r => ((r as any).rifleType || 'bolt') === rifleTypeFilter);

  return (
    <div className="space-y-4">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold" style={{ color: '#C9A84C' }}>Rifle Inventory</h2>
          <div className="flex gap-1 p-1 rounded-md border border-[#2a2520]" style={{ backgroundColor: '#111110' }}>
            {(['bolt', 'gas'] as const).map(t => (
              <button key={t} onClick={() => setRifleTypeFilter(t)}
                className="px-3 py-1 rounded text-xs font-bold uppercase tracking-widest transition-colors"
                style={rifleTypeFilter === t ? { backgroundColor: '#f59e0b', color: '#0a0a0a' } : { color: '#786040' }}>
                {t === 'bolt' ? 'Bolt Action' : 'Gas-Operated'}
              </button>
            ))}
          </div>
        </div>
        {!isAdding && rifles.length > 0 && (
          <button onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors"
            style={{ color: '#a09070', borderColor: '#2a2520', backgroundColor: '#191816' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#C9A84C'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#a09070'; }}>
            <Plus className="w-3.5 h-3.5" />Add Rifle
          </button>
        )}
      </div>

      {/* ── Add form ────────────────────────────────────────────────── */}
      {isAdding && (
        <div className="relative rounded-lg border-2 border-dashed p-5 space-y-4" style={{ borderColor: '#2a2520', backgroundColor: '#111110' }}>
          <CloseButton onClick={() => setIsAdding(false)} label="Close form" />
          <p className="text-xs font-bold tracking-widest uppercase pr-8" style={{ color: '#C9A84C' }}>Add New Rifle</p>
          <SharedFields data={{ ...newRifle, rifleType: rifleTypeFilter } as any}
            onChange={(f, v) => setNewRifle((prev: any) => ({ ...prev, [f]: v, rifleType: rifleTypeFilter }))} />
          {rifleTypeFilter === 'gas' && (
            <div className="border-t pt-3" style={{ borderColor: '#2a2520' }}>
              <p className="text-[10px] text-[#786040] uppercase tracking-widest mb-3">Gas System</p>
              <GasFields data={{ ...newRifle, rifleType: rifleTypeFilter } as any}
                onChange={(f, v) => setNewRifle({ ...newRifle, [f]: v } as any)} />
            </div>
          )}

          {/* Barrel section */}
          <div className="border-t pt-3" style={{ borderColor: '#2a2520' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-[#786040] uppercase tracking-widest">First Barrel</p>
              {!addingBarrelOnNew && (
                <button onClick={() => setAddingBarrelOnNew(true)}
                  className="text-[10px] text-[#786040] hover:text-[#C9A84C] flex items-center gap-1 transition-colors">
                  <Plus className="w-3 h-3" />Add barrel details
                </button>
              )}
            </div>
            {addingBarrelOnNew && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(['brand','twist','contour','material','threading'] as (keyof BarrelFormData)[]).map(k => (
                  <div key={k} className="space-y-1">
                    <Label className={LABEL_CLS}>{k.charAt(0).toUpperCase() + k.slice(1)}</Label>
                    <Input value={newBarrelForm[k]} onChange={e => setNewBarrelForm(p => ({ ...p, [k]: e.target.value }))} className={INPUT_CLS} />
                  </div>
                ))}
                <div className="space-y-1">
                  <Label className={LABEL_CLS}>Length (in)</Label>
                  <Input type="number" value={newBarrelForm.length} onChange={e => setNewBarrelForm(p => ({ ...p, length: e.target.value }))} className={INPUT_CLS} />
                </div>
                <div className="space-y-1">
                  <Label className={LABEL_CLS}>Life Warning (rounds)</Label>
                  <Input type="number" value={newBarrelForm.barrelLifeRounds} onChange={e => setNewBarrelForm(p => ({ ...p, barrelLifeRounds: e.target.value }))} className={INPUT_CLS} />
                </div>
                <div className="space-y-1">
                  <Label className={LABEL_CLS}>Installed Date</Label>
                  <Input type="date" value={newBarrelForm.installedDate} onChange={e => setNewBarrelForm(p => ({ ...p, installedDate: e.target.value }))} className={INPUT_CLS} />
                </div>
              </div>
            )}
          </div>

          {/* Photo */}
          <div className="pt-2 border-t" style={{ borderColor: '#2a2520' }}>
            {newRifleImage ? (
              <div className="relative group/img inline-block" style={{ width: '25%' }}>
                <img src={newRifleImage} alt="Rifle" className="w-full h-auto object-contain rounded-lg block" style={{ border: '1px solid #2a2520', backgroundColor: '#0e0d0b' }} />
                <label className="absolute bottom-2 right-2 cursor-pointer rounded-md px-2 py-1 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center gap-1" style={{ backgroundColor: '#d97706' }}>
                  <Camera className="w-3.5 h-3.5 text-white" /><span className="text-white text-xs font-semibold">Replace</span>
                  {photoInput(setNewRifleImage, () => {})}
                </label>
              </div>
            ) : (
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-semibold px-2.5 py-1.5 rounded-md border transition-colors" style={{ color: '#a09070', borderColor: '#2a2520', backgroundColor: '#191816' }}>
                <Camera className="w-3.5 h-3.5" />Add Rifle Photo
                {photoInput(setNewRifleImage)}
              </label>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button onClick={() => setIsAdding(false)} variant="outline" className="border-[#2a2520] text-[#786040] hover:text-[#C9A84C] hover:bg-[#191816]">Cancel</Button>
            <Button onClick={handleAdd} className="bg-amber-600 hover:bg-amber-700 text-white">
              <Save className="w-4 h-4 mr-2" />Save Rifle
            </Button>
          </div>
        </div>
      )}

      {/* ── Rifle list ──────────────────────────────────────────────── */}
      <div className="space-y-2">
        {visibleRifles.map((rifle) => {
          const activeBarrel = (rifle.barrels ?? []).find(b => b.active && !b.retired);
          const isExpanded = expandedId === rifle.id;

          return (
            <div key={rifle.id} className="rounded-md border transition-colors" style={{ backgroundColor: '#111110', borderColor: '#1e1c19' }}>

              {editingId === rifle.id ? (
                /* Edit form */
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#C9A84C' }}>Editing Rifle</span>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={cancelEdit} className="text-[#786040] hover:text-[#C9A84C] p-1 h-8 w-8"><X className="w-4 h-4" /></Button>
                      <Button size="sm" onClick={saveEdit} className="bg-amber-600 hover:bg-amber-700 p-1 h-8 w-8"><Save className="w-4 h-4" /></Button>
                    </div>
                  </div>
                  <SharedFields data={editForm as any} onChange={(f, v) => setEditForm((prev: any) => ({ ...prev, [f]: v }))} />
                  {((editForm as any).rifleType === 'gas') && (
                    <div className="border-t pt-3" style={{ borderColor: '#2a2520' }}>
                      <p className="text-[10px] text-[#786040] uppercase tracking-widest mb-3">Gas System</p>
                      <GasFields data={editForm as any} onChange={(f, v) => setEditForm({ ...editForm, [f]: v } as any)} />
                    </div>
                  )}
                  <div className="pt-2 border-t" style={{ borderColor: '#2a2520' }}>
                    {(rifleImages[editingId!] || (editForm as any).__pendingPhoto) ? (
                      <div className="flex items-end gap-3">
                        <div className="relative group/img inline-block" style={{ width: '25%' }}>
                          <img src={(editForm as any).__pendingPhoto || rifleImages[editingId!]} alt="Rifle"
                            className="w-full h-auto object-contain rounded-lg block" style={{ border: '1px solid #2a2520', backgroundColor: '#0e0d0b' }} />
                          <label className="absolute bottom-2 right-2 cursor-pointer rounded-md px-2 py-1 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center gap-1" style={{ backgroundColor: '#d97706' }}>
                            <Camera className="w-3.5 h-3.5 text-white" /><span className="text-white text-xs font-semibold">Replace</span>
                            {photoInput(dataUrl => setEditForm(p => ({ ...p, __pendingPhoto: dataUrl } as any)), () => {})}
                          </label>
                        </div>
                        <button onClick={() => { deletePhoto(editingId!); setEditForm(p => { const n = { ...p } as any; delete n.__pendingPhoto; return n; }); }}
                          className="text-xs text-red-500 hover:text-red-400 flex items-center gap-1 mb-1">
                          <X className="w-3 h-3" /> Delete Photo
                        </button>
                      </div>
                    ) : (
                      <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-semibold px-2.5 py-1.5 rounded-md border transition-colors" style={{ color: '#a09070', borderColor: '#2a2520', backgroundColor: '#191816' }}>
                        <Camera className="w-3.5 h-3.5" />Add Rifle Photo
                        {photoInput(dataUrl => setEditForm(p => ({ ...p, __pendingPhoto: dataUrl } as any)))}
                      </label>
                    )}
                  </div>
                </div>
              ) : (
                /* List row */
                <>
                  <div className="w-full flex items-center justify-between p-3"
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#2a2520'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#1e1c19'; }}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className="inline-block text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded min-w-[100px] text-center flex-shrink-0"
                        style={{ color: '#C9A84C', border: '1px solid rgba(90,67,29,0.5)' }}>
                        {rifle.caliber}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <div className="font-medium text-sm" style={{ color: '#C9A84C' }}>{rifle.action}</div>
                          <span className="text-[10px] uppercase tracking-widest" style={{ color: '#8a7a6a' }}>
                            {((rifle as any).rifleType || 'bolt') === 'gas' ? 'Gas' : 'Bolt'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-0.5 text-xs">
                          {rifle.chassis && (isFactoryBuild(rifle)
                            ? <span><span style={{ color: '#8a7a6a' }}>Build: </span><span style={{ color: '#c4b090' }}>Factory</span></span>
                            : <span><span style={{ color: '#8a7a6a' }}>Chassis: </span><span style={{ color: '#c4b090' }}>{rifle.chassis}</span></span>)}
                          {rifle.trigger && <span><span style={{ color: '#8a7a6a' }}>Trigger: </span><span style={{ color: '#c4b090' }}>{rifle.trigger}</span></span>}
                          {/* Active barrel summary */}
                          {activeBarrel && (
                            <>
                              <span><span style={{ color: '#8a7a6a' }}>Barrel: </span><span style={{ color: '#c4b090' }}>{activeBarrel.brand} {activeBarrel.length}"</span></span>
                              {activeBarrel.twist && <span><span style={{ color: '#8a7a6a' }}>Twist: </span><span style={{ color: '#c4b090' }}>{activeBarrel.twist}</span></span>}
                            </>
                          )}
                        </div>
                        {/* Barrel life bar (active barrel) */}
                        {activeBarrel && (() => {
                          const sessionRounds = roundCountMap[rifle.id] ?? 0;
                          const rounds = Math.max(sessionRounds, activeBarrel.roundOffset ?? 0) + (txRoundMap[rifle.id] ?? 0);
                          const threshold = activeBarrel.barrelLifeRounds;
                          const pct = threshold ? rounds / threshold : null;
                          const warn = pct !== null && pct >= 0.8;
                          const critical = pct !== null && pct >= 1;
                          return (
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs" style={{ color: critical ? '#ef4444' : warn ? '#f59e0b' : '#8a7a6a' }}>
                                {rounds.toLocaleString()} rounds fired
                              </span>
                              {threshold && (
                                <>
                                  <div className="flex-1 max-w-[120px] h-1 rounded-full overflow-hidden" style={{ backgroundColor: '#2a2520' }}>
                                    <div className="h-full rounded-full transition-all"
                                      style={{ width: `${Math.min(100, (pct ?? 0) * 100)}%`, backgroundColor: critical ? '#ef4444' : warn ? '#f59e0b' : '#3a3228' }} />
                                  </div>
                                  <span className="text-xs" style={{ color: '#8a7a6a' }}>{threshold.toLocaleString()} limit</span>
                                </>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {rifleImages[rifle.id] && (
                        <div className="relative"
                          onMouseEnter={() => setHoveredRifleId(rifle.id)}
                          onMouseLeave={() => setHoveredRifleId(null)}>
                          <img src={rifleImages[rifle.id]} alt="Rifle"
                            style={{ width: 72, height: 'auto', cursor: 'zoom-in', border: '1px solid #2a2520', backgroundColor: '#0e0d0b' }}
                            className="object-contain rounded block" />
                          {hoveredRifleId === rifle.id && (
                            <div className="absolute z-50 bottom-0 right-full mr-2 pointer-events-none" style={{ width: 440, maxWidth: '60vw' }}>
                              <img src={rifleImages[rifle.id]} alt="Rifle enlarged"
                                className="w-full h-auto object-contain rounded-lg"
                                style={{ border: '1px solid #2a2520', backgroundColor: '#0e0d0b', boxShadow: '0 8px 32px rgba(0,0,0,0.9)' }} />
                            </div>
                          )}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <button onClick={() => setExpandedId(isExpanded ? null : rifle.id)}
                          className="p-1.5 transition-colors" style={{ color: '#4a4238' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#C9A84C'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#4a4238'}>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                        <Button size="sm" variant="ghost" onClick={() => startEdit(rifle)} className="text-[#786040] hover:text-[#C9A84C] h-8 w-8 p-0"><Edit className="w-4 h-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteRifle(rifle.id)} className="text-[#4a4238] hover:text-red-400 hover:bg-red-900/20 h-8 w-8 p-0"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded barrel tracker */}
                  {isExpanded && (
                    <div className="px-4 pb-4">
                      <BarrelTracker
                        rifle={rifle}
                        onUpdateBarrels={barrels => updateBarrels(rifle.id, barrels)}
                        roundCountMap={roundCountMap}
                        txRoundMap={txRoundMap}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Empty state ─────────────────────────────────────────────── */}
      {visibleRifles.length === 0 && !isAdding && (
        <div onClick={() => setIsAdding(true)}
          className="text-center py-12 rounded-lg border-2 border-dashed cursor-pointer transition-colors"
          style={{ borderColor: '#2a2520', color: '#4a4238' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#786040'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#2a2520'; }}>
          <Plus className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-medium" style={{ color: '#786040' }}>
            Add your first {rifleTypeFilter === 'gas' ? 'gas-operated' : 'bolt action'} rifle
          </p>
          <p className="text-xs mt-1" style={{ color: '#4a4238' }}>Click to start tracking rifle inventory</p>
        </div>
      )}
    </div>
  );
}
