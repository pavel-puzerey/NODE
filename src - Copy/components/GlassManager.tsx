import { supabase } from '../lib/supabase';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { AutoInput } from './ui/AutoInput';
import { OPTICS } from '../data/autofill';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, ChevronDown, ChevronUp, Search, Glasses, Crosshair, Eye, Ruler, Camera, Edit2, X } from 'lucide-react';
import { Glass } from '../types';
import { generateId } from '../utils/id';
import { RowHeader, Cell } from './ui/RowGrid';
import { useBackClose } from '../utils/backNav';
import { CloseButton } from './ui/CloseButton';

const OPT_COLS = '168px minmax(0,1.5fr) minmax(0,1fr) 112px';

interface GlassManagerProps {
  glass: Glass[];
  setGlass: (glass: Glass[] | ((prev: Glass[]) => Glass[])) => void;
}

// ── Warm class constants ──────────────────────────────────────────────────────
const INPUT_CLS  = 'bg-[#201e1b] border-[#2a2520] text-[#C9A84C] placeholder:text-[#4a4238]';
const LABEL_CLS  = 'text-[#786040] text-xs tracking-wide';
const SEL_TRIG   = 'bg-[#201e1b] border-[#2a2520] text-[#C9A84C]';
const SEL_CONT   = 'bg-[#191816] border-[#2a2520]';

async function uploadReticlePhoto(glassId: string, dataUrl: string): Promise<string | null> {
  try {
    const base64 = dataUrl.split(',')[1];
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    const path = `reticles/${glassId}.jpg`;
    const { error } = await supabase.storage.from('glass-photos').upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
    if (error) { console.error('Reticle upload error:', error); return null; }
    const { data } = supabase.storage.from('glass-photos').getPublicUrl(path);
    return data.publicUrl + '?t=' + Date.now();
  } catch (e) { console.error('[reticle] exception:', e); return null; }
}

async function deleteReticlePhoto(glassId: string) {
  await supabase.storage.from('glass-photos').remove([`reticles/${glassId}.jpg`]);
}

export function GlassManager({ glass, setGlass }: GlassManagerProps) {
  const [expandedId,   setExpandedId]   = useState<string | null>(null);
  const [isAdding,     setIsAdding]     = useState(false);
  const [editingId,    setEditingId]    = useState<string | null>(null);
  const [zoomedImage,  setZoomedImage]  = useState<string | null>(null);
  useBackClose(!!zoomedImage, () => setZoomedImage(null));
  const [reticleUrls,  setReticleUrls]  = useState<Record<string, string>>({});
  const [uploading,    setUploading]    = useState<string | null>(null); // glassId being uploaded

  // Form state
  const [type,             setType]             = useState('rifle-scope');
  const [brand,            setBrand]            = useState('');
  const [model,            setModel]            = useState('');
  const [magnification,    setMagnification]    = useState('');
  const [reticle,          setReticle]          = useState('');
  const [tubeSize,         setTubeSize]         = useState('');
  const [turretType,       setTurretType]       = useState('');
  const [objectiveLens,    setObjectiveLens]    = useState('');
  const [eyepiece,         setEyepiece]         = useState('');
  const [hasReticle,       setHasReticle]       = useState(false);
  const [prismType,        setPrismType]        = useState<'Roof' | 'Porro'>('Roof');
  const [fieldOfView,      setFieldOfView]      = useState('');
  const [binoMagnification,setBinoMagnification]= useState('');
  const [weight,           setWeight]           = useState('');
  const [maxRange,         setMaxRange]         = useState('');
  const [angleComp,        setAngleComp]        = useState(false);
  const [ballisticCalc,    setBallisticCalc]    = useState(false);
  const [notes,            setNotes]            = useState('');
  const [reticleImage,     setReticleImage]     = useState<string | null>(null);

  useEffect(() => {
    const loadUrls = async () => {
      const urls: Record<string, string> = {};
      for (const item of glass) {
        if ((item as any).reticleImageUrl) {
          urls[item.id] = (item as any).reticleImageUrl;
        } else {
          const path = `reticles/${item.id}.jpg`;
          const { data } = supabase.storage.from('glass-photos').getPublicUrl(path);
          try {
            const res = await fetch(data.publicUrl, { method: 'HEAD' });
            if (res.ok) urls[item.id] = data.publicUrl + '?t=' + Date.now();
          } catch {}
        }
      }
      setReticleUrls(urls);
    };
    loadUrls();
  }, [glass.map(g => g.id).join(',')]);

  const getTypeLabel = (t: string) => ({
    'rifle-scope':   'Rifle Scope',
    'spotting-scope':'Spotting Scope',
    'binoculars':    'Binoculars',
    'rangefinder':   'Rangefinder',
    'red-dot':       'Red Dot',
    'prism-scope':   'Prism Scope',
  }[t] ?? 'Glass');

  // ── Change reticle photo directly from expanded view ─────────────────────
  const handleInlineReticleChange = async (itemId: string, file: File) => {
    setUploading(itemId);
    try {
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target?.result as string);
        reader.readAsDataURL(file);
      });
      const url = await uploadReticlePhoto(itemId, dataUrl);
      if (url) {
        setReticleUrls(prev => ({ ...prev, [itemId]: url }));
        setGlass(prev => (prev as Glass[]).map(g =>
          g.id === itemId ? { ...g, reticleImageUrl: url } as any : g
        ));
      }
    } finally {
      setUploading(null);
    }
  };

  const handleAdd = async () => {
    if (!brand || !model) return;
    const item: any = {
      id: editingId || generateId(),
      userId: 'user-1',
      type, brand, model,
      magnification:    (['rifle-scope','prism-scope','spotting-scope','rangefinder'].includes(type)) ? magnification : undefined,
      reticle:          (['rifle-scope','red-dot','prism-scope'].includes(type)) ? reticle : undefined,
      tubeSize:         (['rifle-scope','red-dot','prism-scope'].includes(type)) ? tubeSize : undefined,
      turretType:       type === 'rifle-scope' ? turretType : undefined,
      objectiveLens:    type === 'spotting-scope' ? objectiveLens : undefined,
      eyepiece:         type === 'spotting-scope' ? eyepiece : undefined,
      hasReticle:       type === 'spotting-scope' ? hasReticle : undefined,
      prismType:        type === 'binoculars' ? prismType : undefined,
      fieldOfView:      type === 'binoculars' ? fieldOfView : undefined,
      binoMagnification:type === 'binoculars' ? binoMagnification : undefined,
      weight:           type === 'binoculars' ? weight : undefined,
      maxRange:         type === 'rangefinder' ? maxRange : undefined,
      angleComp:        type === 'rangefinder' ? angleComp : undefined,
      ballisticCalc:    type === 'rangefinder' ? ballisticCalc : undefined,
      notes,
      createdAt: editingId
        ? (glass.find(g => g.id === editingId)?.createdAt || new Date().toISOString())
        : new Date().toISOString(),
    };

    if (reticleImage && reticleImage.startsWith('data:')) {
      const url = await uploadReticlePhoto(item.id, reticleImage);
      if (url) {
        item.reticleImageUrl = url;
        setReticleUrls(prev => ({ ...prev, [item.id]: url }));
      }
    } else if (reticleImage) {
      // already a remote URL (kept from before)
      item.reticleImageUrl = reticleImage;
    }

    if (editingId) setGlass(glass.map(g => g.id === editingId ? item : g));
    else           setGlass([...glass, item]);
    resetForm();
  };

  const startEdit = (item: Glass) => {
    setEditingId(item.id);
    setType(item.type);
    setBrand(item.brand);
    setModel(item.model);
    setMagnification(item.magnification || '');
    setReticle(item.reticle || '');
    setTubeSize(item.tubeSize || '');
    setTurretType(item.turretType || '');
    setObjectiveLens(item.objectiveLens || '');
    setEyepiece(item.eyepiece || '');
    setHasReticle(item.hasReticle || false);
    setPrismType(item.prismType || 'Roof');
    setFieldOfView(item.fieldOfView || '');
    setBinoMagnification((item as any).binoMagnification || '');
    setWeight(item.weight || '');
    setMaxRange(item.maxRange || '');
    setAngleComp(item.angleComp || false);
    setBallisticCalc(item.ballisticCalc || false);
    setNotes(item.notes || '');
    setReticleImage((item as any).reticleImageUrl || reticleUrls[item.id] || null);
    setIsAdding(true);
    setExpandedId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this optic?')) {
      deleteReticlePhoto(id);
      setGlass(glass.filter(g => g.id !== id));
    }
  };

  const resetForm = () => {
    setBrand(''); setModel(''); setMagnification(''); setReticle('');
    setTubeSize(''); setTurretType(''); setObjectiveLens(''); setEyepiece('');
    setHasReticle(false); setPrismType('Roof'); setFieldOfView('');
    setBinoMagnification(''); setWeight(''); setMaxRange('');
    setAngleComp(false); setBallisticCalc(false); setNotes('');
    setReticleImage(null); setIsAdding(false); setEditingId(null);
  };

  // Alphabetical by type label, then brand and model (display order only)
  const sortedGlass = [...glass].sort((a, b) =>
    `${getTypeLabel(a.type)} ${a.brand} ${a.model}`.localeCompare(`${getTypeLabel(b.type)} ${b.brand} ${b.model}`, undefined, { sensitivity: 'base', numeric: true }));

  return (
    <div className="space-y-6">

      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold" style={{ color: '#C9A84C' }}>Optics</h2>
        {!isAdding && glass.length > 0 && (
          <button onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors"
            style={{ color: '#a09070', borderColor: '#2a2520', backgroundColor: '#191816' }}
          >
            <Plus className="w-3.5 h-3.5" />Add Optic
          </button>
        )}
      </div>

      {/* ── Add / Edit form ───────────────────────────────────────────── */}
      {isAdding && (
        <div className="relative rounded-lg border p-5 space-y-4" style={{ backgroundColor: '#111110', borderColor: '#2a2520' }}>
          <CloseButton onClick={resetForm} label="Close form" />
          <p className="text-xs font-bold tracking-widest uppercase pr-8" style={{ color: '#C9A84C' }}>
            {editingId ? 'Edit Optic' : 'Add New Glass'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className={LABEL_CLS}>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className={SEL_TRIG}><SelectValue /></SelectTrigger>
                <SelectContent className={SEL_CONT}>
                  <SelectItem value="rifle-scope">Rifle Scope</SelectItem>
                  <SelectItem value="spotting-scope">Spotting Scope</SelectItem>
                  <SelectItem value="binoculars">Binoculars</SelectItem>
                  <SelectItem value="rangefinder">Rangefinder</SelectItem>
                  <SelectItem value="red-dot">Red Dot</SelectItem>
                  <SelectItem value="prism-scope">Prism Scope</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className={LABEL_CLS}>Brand</Label>
              <AutoInput value={brand} onChange={setBrand} options={(OPTICS[type] || []).map(o => o.brand)} className={INPUT_CLS}
                placeholder={({'rifle-scope':'Vortex','spotting-scope':'Swarovski','binoculars':'Leica','rangefinder':'Leica','red-dot':'Aimpoint','prism-scope':'Trijicon'} as Record<string,string>)[type] || 'Brand'} />
            </div>
            <div className="space-y-1.5">
              <Label className={LABEL_CLS}>Model</Label>
              <AutoInput value={model} onChange={setModel} className={INPUT_CLS}
                options={(() => { const list = OPTICS[type] || []; const b = list.find(o => o.brand.toLowerCase() === brand.trim().toLowerCase()); return (b ? b.models : list.flatMap(o => o.models)).map(m => m.name); })()}
                onPick={(name) => {
                  const list = OPTICS[type] || [];
                  const b = list.find(o => o.brand.toLowerCase() === brand.trim().toLowerCase());
                  const hit = (b ? b.models : list.flatMap(o => o.models)).find(m => m.name === name);
                  const owner = b || list.find(o => o.models.some(m => m.name === name));
                  if (owner && !brand.trim()) setBrand(owner.brand);
                  if (hit?.mag && !magnification.trim()) setMagnification(hit.mag);
                  if (hit?.reticle && !reticle.trim()) setReticle(hit.reticle);
                }}
                placeholder={({'rifle-scope':'PST Gen II 5-25x50','spotting-scope':'ATX 85','binoculars':'Noctivid 10x42','rangefinder':'Rangemaster CRF 3500.COM','red-dot':'CompM5','prism-scope':'ACOG 4x32'} as Record<string,string>)[type] || 'Model'} />
            </div>
          </div>

          {/* Rifle scope fields */}
          {type === 'rifle-scope' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className={LABEL_CLS}>Magnification × Obj</Label>
                <Input value={magnification} onChange={e => setMagnification(e.target.value)} className={INPUT_CLS} placeholder="5-25x50" />
              </div>
              <div className="space-y-1.5">
                <Label className={LABEL_CLS}>Reticle</Label>
                <Input value={reticle} onChange={e => setReticle(e.target.value)} className={INPUT_CLS} placeholder="EBR-2C" />
              </div>
              <div className="space-y-1.5">
                <Label className={LABEL_CLS}>Reticle Photo</Label>
                {reticleImage ? (
                  <div className="relative group">
                    <img src={reticleImage} alt="Reticle" className="w-full h-32 object-contain rounded-lg" style={{ border: '1px solid #2a2520', backgroundColor: '#0e0d0b' }} />
                    <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-lg gap-1.5">
                      <Camera className="w-4 h-4 text-white" /><span className="text-white text-xs">Change</span>
                      <input type="file" accept="image/*" className="hidden" onChange={e => {
                        const f = e.target.files?.[0]; if (!f) return;
                        const r = new FileReader(); r.onload = ev => setReticleImage(ev.target?.result as string); r.readAsDataURL(f);
                      }} />
                    </label>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 w-full py-3 border border-dashed rounded-lg cursor-pointer transition-colors text-xs"
                    style={{ borderColor: '#2a2520', color: '#786040', backgroundColor: '#0e0d0b' }}>
                    <Camera className="w-4 h-4" />Upload reticle image
                    <input type="file" accept="image/*" className="hidden" onChange={e => {
                      const f = e.target.files?.[0]; if (!f) return;
                      const r = new FileReader(); r.onload = ev => setReticleImage(ev.target?.result as string); r.readAsDataURL(f);
                    }} />
                  </label>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className={LABEL_CLS}>Tube Size</Label>
                <Input value={tubeSize} onChange={e => setTubeSize(e.target.value)} className={INPUT_CLS} placeholder="30mm" />
              </div>
              <div className="space-y-1.5">
                <Label className={LABEL_CLS}>Turret Type</Label>
                <Input value={turretType} onChange={e => setTurretType(e.target.value)} className={INPUT_CLS} placeholder="Zero Stop" />
              </div>
            </div>
          )}

          {/* Spotting scope fields */}
          {type === 'spotting-scope' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5"><Label className={LABEL_CLS}>Magnification</Label><Input value={magnification} onChange={e => setMagnification(e.target.value)} className={INPUT_CLS} placeholder="15-45x" /></div>
              <div className="space-y-1.5"><Label className={LABEL_CLS}>Objective Lens</Label><Input value={objectiveLens} onChange={e => setObjectiveLens(e.target.value)} className={INPUT_CLS} placeholder="60mm" /></div>
              <div className="space-y-1.5"><Label className={LABEL_CLS}>Eyepiece</Label><Input value={eyepiece} onChange={e => setEyepiece(e.target.value)} className={INPUT_CLS} placeholder="20-60x" /></div>
              <div className="flex items-center gap-2 mt-4">
                <input type="checkbox" id="hasReticle" checked={hasReticle} onChange={e => setHasReticle(e.target.checked)}
                  className="w-4 h-4 rounded accent-amber-500" style={{ borderColor: '#2a2520' }} />
                <Label htmlFor="hasReticle" className={LABEL_CLS}>Has Reticle</Label>
              </div>
            </div>
          )}

          {/* Binoculars fields */}
          {type === 'binoculars' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5"><Label className={LABEL_CLS}>Magnification × Objective</Label><Input value={binoMagnification} onChange={e => setBinoMagnification(e.target.value)} className={INPUT_CLS} placeholder="10x42" /></div>
              <div className="space-y-1.5">
                <Label className={LABEL_CLS}>Prism Type</Label>
                <Select value={prismType} onValueChange={(v: any) => setPrismType(v)}>
                  <SelectTrigger className={SEL_TRIG}><SelectValue /></SelectTrigger>
                  <SelectContent className={SEL_CONT}>
                    <SelectItem value="Roof">Roof</SelectItem>
                    <SelectItem value="Porro">Porro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className={LABEL_CLS}>Field of View</Label><Input value={fieldOfView} onChange={e => setFieldOfView(e.target.value)} className={INPUT_CLS} placeholder="369ft @ 1000yds" /></div>
              <div className="space-y-1.5"><Label className={LABEL_CLS}>Weight</Label><Input value={weight} onChange={e => setWeight(e.target.value)} className={INPUT_CLS} placeholder="28 oz" /></div>
            </div>
          )}

          {/* Rangefinder fields */}
          {type === 'rangefinder' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5"><Label className={LABEL_CLS}>Magnification</Label><Input value={magnification} onChange={e => setMagnification(e.target.value)} className={INPUT_CLS} placeholder="7x" /></div>
              <div className="space-y-1.5"><Label className={LABEL_CLS}>Max Range</Label><Input value={maxRange} onChange={e => setMaxRange(e.target.value)} className={INPUT_CLS} placeholder="2000 yards" /></div>
              <div className="flex items-center gap-2 mt-4">
                <input type="checkbox" id="angleComp" checked={angleComp} onChange={e => setAngleComp(e.target.checked)} className="w-4 h-4 rounded accent-amber-500" />
                <Label htmlFor="angleComp" className={LABEL_CLS}>Angle Compensation</Label>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <input type="checkbox" id="ballisticCalc" checked={ballisticCalc} onChange={e => setBallisticCalc(e.target.checked)} className="w-4 h-4 rounded accent-amber-500" />
                <Label htmlFor="ballisticCalc" className={LABEL_CLS}>Ballistic Calculator</Label>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className={LABEL_CLS}>Notes</Label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} className={INPUT_CLS} placeholder="Additional notes…" />
          </div>

          <div className="flex gap-2 pt-1">
            <Button onClick={handleAdd} className="bg-amber-600 hover:bg-amber-700 text-white">
              <Plus className="w-4 h-4 mr-2" />{editingId ? 'Update Optic' : 'Add Glass'}
            </Button>
            <Button onClick={resetForm} variant="outline" className="border-[#2a2520] text-[#786040] hover:text-[#C9A84C] hover:bg-[#191816]">
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* ── Glass list ────────────────────────────────────────────────── */}
      <div className="space-y-2">
        {glass.length === 0 && !isAdding ? (
          <div onClick={() => setIsAdding(true)}
            className="text-center py-12 rounded-lg border-2 border-dashed cursor-pointer transition-colors"
            style={{ borderColor: '#2a2520', color: '#4a4238' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#786040'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#2a2520'; }}
          >
            <Plus className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium" style={{ color: '#786040' }}>Add your first optic</p>
            <p className="text-xs mt-1" style={{ color: '#4a4238' }}>Click to start tracking optics</p>
          </div>
        ) : (
          <>
          <RowHeader cols={OPT_COLS} labels={['Type', 'Item', 'Magnification', '']} />
          {sortedGlass.map((item) => (
            <div key={item.id}>
              {/* Row button */}
              <button
                onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                className="node-row-grid node-stack w-full p-3 rounded-md border text-left transition-colors"
                style={{ ['--cols' as any]: OPT_COLS, backgroundColor: '#111110', borderColor: expandedId === item.id ? '#2a2520' : '#1e1c19', borderBottomLeftRadius: expandedId === item.id ? 0 : undefined, borderBottomRightRadius: expandedId === item.id ? 0 : undefined }}
              >
                <span className="node-first block text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded text-center leading-tight break-words"
                  style={{ color: '#C9A84C', border: '1px solid rgba(90,67,29,0.5)' }}>
                  {getTypeLabel(item.type)}
                </span>
                <div className="min-w-0 font-medium text-sm truncate" style={{ color: '#C9A84C' }} title={`${item.brand} ${item.model}`}>{item.brand} {item.model}</div>
                <Cell mono label="Magnification">{item.magnification || (item as any).binoMagnification}</Cell>
                <div className="node-last flex items-center justify-end gap-1">
                  <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); startEdit(item); }} className="text-[#786040] hover:text-[#C9A84C] h-8 w-8 p-0">
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); handleDelete(item.id); }} className="text-[#4a4238] hover:text-red-400 hover:bg-red-900/20 h-8 w-8 p-0">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  {expandedId === item.id
                    ? <ChevronUp className="w-4 h-4 ml-1" style={{ color: '#786040' }} />
                    : <ChevronDown className="w-4 h-4 ml-1" style={{ color: '#4a4238' }} />}
                </div>
              </button>

              {/* Expanded detail panel */}
              {expandedId === item.id && (
                <div className="p-4 border border-t-0 rounded-b-md space-y-3" style={{ backgroundColor: '#0e0d0b', borderColor: '#2a2520' }}>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    {[
                      ['Type',  getTypeLabel(item.type)],
                      ['Brand', item.brand],
                      ['Model', item.model],
                      item.magnification           && ['Magnification', item.magnification],
                      (item as any).binoMagnification && ['Magnification', (item as any).binoMagnification],
                      item.reticle                 && ['Reticle', item.reticle],
                      item.tubeSize                && ['Tube Size', item.tubeSize],
                      item.turretType              && ['Turret Type', item.turretType],
                      item.objectiveLens           && ['Objective Lens', item.objectiveLens],
                      item.eyepiece                && ['Eyepiece', item.eyepiece],
                      item.prismType               && ['Prism Type', item.prismType],
                      item.fieldOfView             && ['Field of View', item.fieldOfView],
                      item.weight                  && ['Weight', item.weight],
                      item.maxRange                && ['Max Range', item.maxRange],
                    ].filter(Boolean).map(([label, value]) => (
                      <div key={label as string}>
                        <span className="block text-xs mb-0.5" style={{ color: '#4a4238' }}>{label as string}</span>
                        <span style={{ color: '#C9A84C' }}>{value as string}</span>
                      </div>
                    ))}
                  </div>

                  {item.notes && (
                    <div className="pt-3 border-t" style={{ borderColor: '#2a2520' }}>
                      <span className="block text-xs mb-1" style={{ color: '#4a4238' }}>Notes</span>
                      <p className="text-sm" style={{ color: '#786040' }}>{item.notes}</p>
                    </div>
                  )}

                  {/* Reticle image — with working inline change */}
                  {item.type === 'rifle-scope' && (
                    <div className="pt-3 border-t" style={{ borderColor: '#2a2520' }}>
                      <span className="block text-xs mb-2" style={{ color: '#4a4238' }}>Reticle Image</span>
                      {/* Always-rendered hidden input — never conditionally mounted */}
                      <input
                        id={`reticle-file-${item.id}`}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => {
                          const f = e.target.files?.[0];
                          if (f) handleInlineReticleChange(item.id, f);
                          e.target.value = '';
                        }}
                      />
                      {reticleUrls[item.id] ? (
                        <div className="space-y-2">
                          <img
                            src={reticleUrls[item.id]}
                            alt="Reticle"
                            className="w-full max-h-48 object-contain rounded-lg cursor-zoom-in"
                            style={{ border: '1px solid #2a2520', backgroundColor: '#0a0a0a' }}
                            onClick={() => setZoomedImage(reticleUrls[item.id])}
                          />
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => setZoomedImage(reticleUrls[item.id])}
                              className="text-xs transition-colors" style={{ color: '#786040' }}
                              onMouseEnter={e => (e.currentTarget.style.color = '#C9A84C')}
                              onMouseLeave={e => (e.currentTarget.style.color = '#786040')}
                            >
                              🔍 View enlarged
                            </button>
                            {uploading === item.id ? (
                              <span className="text-xs animate-pulse" style={{ color: '#4a4238' }}>Uploading…</span>
                            ) : (
                              <button
                                type="button"
                                className="text-xs flex items-center gap-1 transition-colors"
                                style={{ color: '#786040' }}
                                onMouseEnter={e => (e.currentTarget.style.color = '#C9A84C')}
                                onMouseLeave={e => (e.currentTarget.style.color = '#786040')}
                                onClick={() => document.getElementById(`reticle-file-${item.id}`)?.click()}
                              >
                                <Camera className="w-3 h-3" /> Change photo
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        uploading === item.id ? (
                          <span className="text-xs animate-pulse" style={{ color: '#4a4238' }}>Uploading…</span>
                        ) : (
                          <button
                            type="button"
                            className="flex items-center gap-2 text-xs px-3 py-2 rounded border border-dashed"
                            style={{ borderColor: '#2a2520', color: '#786040' }}
                            onClick={() => document.getElementById(`reticle-file-${item.id}`)?.click()}
                          >
                            <Camera className="w-3.5 h-3.5" /> Add reticle photo
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          </>
        )}
      </div>

      {/* ── Zoomed image lightbox ─────────────────────────────────────── */}
      {zoomedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.92)' }}
          onClick={() => setZoomedImage(null)}
        >
          <div className="relative max-w-5xl w-full" onClick={e => e.stopPropagation()}>
            <button onClick={() => setZoomedImage(null)}
              className="absolute -top-9 right-0 flex items-center gap-1.5 text-xs tracking-widest uppercase transition-colors"
              style={{ color: '#786040' }}>
              <X className="w-3.5 h-3.5" /> Close
            </button>
            <img src={zoomedImage} alt="Reticle zoomed"
              className="w-full h-auto max-h-[85vh] object-contain rounded-lg"
              style={{ border: '1px solid #2a2520' }} />
          </div>
        </div>
      )}
    </div>
  );
}
