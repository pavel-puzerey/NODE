import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { AutoInput } from './ui/AutoInput';
import { ACCESSORIES } from '../data/autofill';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, Save, Edit } from 'lucide-react';
import { Accessory } from '../types';
import { generateId } from '../utils/id';
import { RowHeader } from './ui/RowGrid';
import { CloseButton } from './ui/CloseButton';

const ACC_COLS = '176px minmax(0,1.6fr) minmax(0,1.7fr) 72px';

interface AccessoriesProps {
  accessories: Accessory[];
  setAccessories: (accessories: Accessory[] | ((prev: Accessory[]) => Accessory[])) => void;
}

const DEFAULT_ACCESSORY_TYPES: string[] = [
  'Bipod','Suppressor','Muzzle Brake','Shooting Bag','Sling','Chronograph',
  'Tripod','Rifle Case','Magazines','Weather Meter','Scope Rings/Mount',
  'Level','Stage Timer','Other',
];

const BRAND_PLACEHOLDERS: Record<string, string> = {
  'Bipod':'e.g., Atlas','Suppressor':'e.g., SilencerCo','Muzzle Brake':'e.g., APA',
  'Shooting Bag':'e.g., Armageddon Gear','Sling':'e.g., Magpul','Chronograph':'e.g., Garmin',
  'Tripod':'e.g., Really Right Stuff','Rifle Case':'e.g., Pelican','Magazines':'e.g., AICS',
  'Weather Meter':'e.g., Kestrel','Scope Rings/Mount':'e.g., Spuhr','Level':'e.g., Spuhr',
  'Stage Timer':'e.g., Shooters Global','Other':'Brand',
};

const MODEL_PLACEHOLDERS: Record<string, string> = {
  'Bipod':'e.g., CAL (Standard)','Suppressor':'e.g., Omega 300','Muzzle Brake':'e.g., Fast Bastard Gen 3',
  'Shooting Bag':'e.g., Game Changer','Sling':'e.g., MS1','Chronograph':'e.g., Xero C1 Pro',
  'Tripod':'e.g., TVC-34L','Rifle Case':'e.g., 1720','Magazines':'e.g., 10-round .308',
  'Weather Meter':'e.g., 5700 Elite','Scope Rings/Mount':'e.g., SP-4001',
  'Level':'e.g., Scope Level 30mm','Stage Timer':'e.g., Pulse Pro','Other':'Model',
};

interface AccessoryFormProps {
  formData: Partial<Accessory>;
  setFormData: (d: Partial<Accessory>) => void;
  onSave: () => void;
  onCancel: () => void;
  isEditing: boolean;
  allTypes: string[];
  onAddCustomType: (type: string) => void;
}

function AccessoryForm({ formData, setFormData, onSave, onCancel, isEditing, allTypes, onAddCustomType }: AccessoryFormProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customTypeName, setCustomTypeName] = useState('');

  const handleTypeChange = (value: string) => {
    if (value === '__add_custom__') {
      setShowCustomInput(true);
    } else {
      setFormData({ ...formData, accessoryType: value as Accessory['accessoryType'] });
    }
  };

  const handleAddCustomType = () => {
    const trimmed = customTypeName.trim();
    if (!trimmed) return;
    onAddCustomType(trimmed);
    setFormData({ ...formData, accessoryType: trimmed as Accessory['accessoryType'] });
    setCustomTypeName('');
    setShowCustomInput(false);
  };

  return (
    <div className="relative p-4 bg-slate-900 border border-amber-900/40 rounded-md space-y-4">
      <CloseButton onClick={onCancel} label="Close form" />
      <h3 className="text-sm font-semibold text-white pr-8">{isEditing ? 'Edit Accessory' : 'Add New Accessory'}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-slate-300">Accessory Type</Label>
          {showCustomInput ? (
            <div className="flex gap-2">
              <Input
                autoFocus
                value={customTypeName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomTypeName(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') handleAddCustomType();
                  if (e.key === 'Escape') { setShowCustomInput(false); setCustomTypeName(''); }
                }}
                className="bg-slate-950 border-slate-700 text-white h-9 flex-1"
                placeholder="New category name…"
              />
              <Button onClick={handleAddCustomType} className="bg-amber-600 hover:bg-amber-700 text-white h-9 px-3">
                Add
              </Button>
              <Button
                onClick={() => { setShowCustomInput(false); setCustomTypeName(''); }}
                variant="outline"
                className="border border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white h-9 px-3"
              >
                ✕
              </Button>
            </div>
          ) : (
            <Select
              value={formData.accessoryType}
              onValueChange={handleTypeChange}
              disabled={isEditing}
            >
              <SelectTrigger className="bg-slate-950 border-slate-700 text-white h-9"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700" position="popper" sideOffset={4} style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {allTypes.map(type => (
                  <SelectItem key={type} value={type} className="text-white">{type}</SelectItem>
                ))}
                <SelectItem value="__add_custom__" className="text-amber-400 font-semibold border-t border-slate-700 mt-1 pt-1">
                  + Add custom category…
                </SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300">Brand</Label>
          <AutoInput
            value={formData.brand || ''}
            onChange={(v: string) => setFormData({ ...formData, brand: v })}
            options={Object.keys(ACCESSORIES[formData.accessoryType || ''] || {})}
            className="bg-slate-950 border-slate-700 text-white h-9"
            placeholder={BRAND_PLACEHOLDERS[formData.accessoryType || 'Other'] || 'Brand'}
          />
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300">Model</Label>
          <AutoInput
            value={formData.model || ''}
            onChange={(v: string) => setFormData({ ...formData, model: v })}
            options={(() => { const by = ACCESSORIES[formData.accessoryType || ''] || {}; const k = Object.keys(by).find(x => x.toLowerCase() === (formData.brand || '').trim().toLowerCase()); return k ? by[k] : Object.values(by).flat(); })()}
            className="bg-slate-950 border-slate-700 text-white h-9"
            placeholder={MODEL_PLACEHOLDERS[formData.accessoryType || 'Other'] || 'Model'}
          />
        </div>
        {formData.accessoryType === 'Shooting Bag' && (
          <div className="space-y-2">
            <Label className="text-slate-300">Weight (lbs)</Label>
            <Input type="number" step="0.1" value={formData.weight || ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, weight: parseFloat(e.target.value) })} className="bg-slate-950 border-slate-700 text-white h-9" />
          </div>
        )}
        {formData.accessoryType === 'Shooting Bag' && (
          <div className="space-y-2">
            <Label className="text-slate-300">Fill Type</Label>
            <Input value={(formData as any).fillType || ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, fillType: e.target.value } as any)} className="bg-slate-950 border-slate-700 text-white h-9" placeholder="e.g., Barricade Blend, Sand, Rubber Shot" />
          </div>
        )}
        {formData.accessoryType === 'Tripod' && (
          <div className="space-y-2">
            <Label className="text-slate-300">Ballhead</Label>
            <Input value={(formData as any).ballhead || ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, ballhead: e.target.value } as any)} className="bg-slate-950 border-slate-700 text-white h-9" placeholder="e.g., RRS BH-40, Arca-Swiss Z1" />
          </div>
        )}
        <div className="space-y-2 md:col-span-2">
          <Label className="text-slate-300">Notes</Label>
          <Input value={formData.notes || ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, notes: e.target.value })} className="bg-slate-950 border-slate-700 text-white h-9" />
        </div>
      </div>
      <div className="flex gap-2">
        <Button onClick={onSave} className="bg-amber-600 hover:bg-amber-700 text-white">
          <Save className="mr-2 h-4 w-4" />{isEditing ? 'Update' : 'Save'}
        </Button>
        <Button onClick={onCancel} variant="outline" className="border border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white">Cancel</Button>
      </div>
    </div>
  );
}

export function Accessories({ accessories, setAccessories }: AccessoriesProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Accessory>>({
    accessoryType: 'Bipod', brand: '', model: '', weight: undefined, notes: '',
  });

  // Derive custom types from existing accessories so they persist across sessions
  const customTypes: string[] = Array.from(
    new Set(
      accessories
        .map(a => a.accessoryType)
        .filter(t => !DEFAULT_ACCESSORY_TYPES.includes(t))
    )
  );
  const [sessionCustomTypes, setSessionCustomTypes] = useState<string[]>([]);

  const allTypes = [
    ...DEFAULT_ACCESSORY_TYPES,
    ...Array.from(new Set([...customTypes, ...sessionCustomTypes])),
  ];

  const handleAddCustomType = (type: string) => {
    if (!allTypes.includes(type)) {
      setSessionCustomTypes(prev => [...prev, type]);
    }
  };

  const handleSubmit = () => {
    if (!formData.brand || !formData.model) return;

    if (editingId) {
      const original = accessories.find(item => item.id === editingId);
      const updatedItem: Accessory = {
        id: editingId,
        userId: original?.userId || '',
        accessoryType: formData.accessoryType || 'Bipod',
        brand: formData.brand,
        model: formData.model,
        weight: formData.weight,
        fillType: (formData as any).fillType,
        ballhead: (formData as any).ballhead,
        notes: formData.notes,
        createdAt: original?.createdAt || new Date().toISOString(),
      } as Accessory;
      setAccessories((prev: Accessory[]) => prev.map(item => item.id === editingId ? updatedItem : item));
    } else {
      const newItem: Accessory = {
        id: generateId(),
        userId: '',
        accessoryType: formData.accessoryType || 'Bipod',
        brand: formData.brand,
        model: formData.model,
        weight: formData.weight,
        fillType: (formData as any).fillType,
        ballhead: (formData as any).ballhead,
        notes: formData.notes,
        createdAt: new Date().toISOString(),
      } as Accessory;
      setAccessories((prev: Accessory[]) => [...prev, newItem]);
    }

    resetForm();
  };

  const handleEdit = (item: Accessory) => {
    setFormData(item);
    setEditingId(item.id);
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this accessory?')) {
      setAccessories(accessories.filter(item => item.id !== id));
    }
  };

  const resetForm = () => {
    setFormData({ accessoryType: 'Bipod', brand: '', model: '', weight: undefined, notes: '' });
    setIsAdding(false);
    setEditingId(null);
  };

  // Alphabetical by type, then brand and model (display order only)
  const sortedAccessories = [...accessories].sort((a, b) =>
    `${a.accessoryType} ${a.brand} ${a.model}`.localeCompare(`${b.accessoryType} ${b.brand} ${b.model}`, undefined, { sensitivity: 'base', numeric: true }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Accessories</h2>
        {!isAdding && !editingId && accessories.length > 0 && (
          <button onClick={() => setIsAdding(true)} className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors">
            <Plus className="w-3.5 h-3.5" />Add Accessory
          </button>
        )}
      </div>

      {isAdding && !editingId && (
        <AccessoryForm
          formData={formData}
          setFormData={setFormData}
          onSave={handleSubmit}
          onCancel={resetForm}
          isEditing={false}
          allTypes={allTypes}
          onAddCustomType={handleAddCustomType}
        />
      )}

      <div className="space-y-2">
        {accessories.length > 0 && <RowHeader cols={ACC_COLS} labels={['Type', 'Item', 'Details', '']} />}
        {sortedAccessories.map((item) => (
          <div key={item.id}>
            {editingId === item.id ? (
              <AccessoryForm
                formData={formData}
                setFormData={setFormData}
                onSave={handleSubmit}
                onCancel={resetForm}
                isEditing={true}
                allTypes={allTypes}
                onAddCustomType={handleAddCustomType}
              />
            ) : (
              <div className="node-row-grid node-stack p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-md transition-colors" style={{ ['--cols' as any]: ACC_COLS }}>
                <span className="node-first block text-amber-400 text-xs font-bold uppercase tracking-wider border border-amber-900/50 px-2 py-0.5 rounded text-center leading-tight break-words">{item.accessoryType}</span>
                <div className="min-w-0 font-medium text-white text-sm truncate" title={`${item.brand} ${item.model}`}>{item.brand} {item.model}</div>
                <div className="min-w-0 flex flex-wrap gap-x-4 gap-y-0.5 text-xs">
                  {(() => {
                    const parts: React.ReactNode[] = [];
                    if (item.weight && item.accessoryType === 'Shooting Bag') parts.push(<span key="w"><span className="text-slate-600">Weight: </span><span className="text-slate-400">{item.weight} lbs</span></span>);
                    if ((item as any).fillType && item.accessoryType === 'Shooting Bag') parts.push(<span key="f"><span className="text-slate-600">Fill: </span><span className="text-slate-400">{(item as any).fillType}</span></span>);
                    if ((item as any).ballhead && item.accessoryType === 'Tripod') parts.push(<span key="b"><span className="text-slate-600">Ballhead: </span><span className="text-slate-400">{(item as any).ballhead}</span></span>);
                    if (item.notes) parts.push(<span key="n"><span className="text-slate-600">Notes: </span><span className="text-slate-400">{item.notes}</span></span>);
                    return parts.length ? parts : <span className="text-slate-700">—</span>;
                  })()}
                </div>
                <div className="node-last flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(item)} className="text-slate-400 hover:text-white hover:bg-slate-700 h-8 w-8"><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="text-slate-400 hover:text-red-400 hover:bg-slate-700 h-8 w-8"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {accessories.length === 0 && !isAdding && (
        <div onClick={() => setIsAdding(true)} className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-700 rounded-lg cursor-pointer hover:border-amber-600 hover:bg-slate-900/50 transition-colors">
          <Plus className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-lg font-medium text-slate-400">Add your first accessory</p>
          <p className="text-sm">Click to start tracking accessories.</p>
        </div>
      )}
    </div>
  );
}
