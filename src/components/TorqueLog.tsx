import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, Edit, Save, X, Gauge, Printer } from 'lucide-react';
import { Rifle } from '../types';
import { useTorqueSpecs, TorqueSpec } from '../hooks/useSupabaseData';

type TorqueUnit = 'in-lbs' | 'ft-lbs' | 'Nm';

const COMPONENT_PRESETS = [
  'Scope Ring Front',
  'Scope Ring Rear',
  'Scope Base Front',
  'Scope Base Rear',
  'Scope Mount',
  'Picatinny Screw Front',
  'Picatinny Screw Rear',
  'Chassis Action Screw Front',
  'Chassis Action Screw Rear',
  'Suppressor Mount',
  'Muzzle Brake',
  'Other',
];

interface TorqueLogProps {
  rifles: Rifle[];
}

// Fixed column widths shared by the header row and every data row so they always line up.
// (Rows were using `auto` columns, which size to each row's own content and drift apart.)
const TORQUE_COLS = 'minmax(0,1.2fr) minmax(0,1fr) 96px minmax(0,1.2fr) 56px';

export function TorqueLog({ rifles }: TorqueLogProps) {
  const [allSpecs, setAllSpecs] = useTorqueSpecs();

  const [selectedRifleId, setSelectedRifleId] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formComponent, setFormComponent] = useState('');
  const [formCustomComponent, setFormCustomComponent] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formTorque, setFormTorque] = useState('');
  const [formUnit, setFormUnit] = useState<TorqueUnit>('in-lbs');
  const [formNotes, setFormNotes] = useState('');

  const [selectedForPrint, setSelectedForPrint] = useState<Set<string>>(new Set());
  const [printMode, setPrintMode] = useState(false);

  const selectedRifle = rifles.find(r => r.id === selectedRifleId);
  const specs = allSpecs.filter(s => s.rifleId === selectedRifleId);

  const togglePrintSelect = (id: string) => {
    setSelectedForPrint(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const selectAllForPrint = () => setSelectedForPrint(new Set(specs.map(s => s.id)));
  const clearPrintSelect = () => setSelectedForPrint(new Set());

  const handlePrint = () => {
    if (!selectedRifle) return;
    const toPrint = specs.filter(s => selectedForPrint.has(s.id));
    if (toPrint.length === 0) return;

    const rows = toPrint.map(s => `
      <tr>
        <td class="comp">${s.component}</td>
        <td>${s.location || '—'}</td>
        <td class="torque">${s.torqueValue} <span class="unit">${s.unit}</span></td>
        <td>${s.notes || '—'}</td>
      </tr>
    `).join('');

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<title>Torque — ${selectedRifle.caliber}</title>
<style>
  @page { size: 5in 3in; margin: 0.1in 0.13in; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 5in; height: 3in;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 9.5pt; color: #000;
    overflow: hidden;
  }
  .page { width: 100%; display: flex; flex-direction: column; align-items: flex-start; }
  .header {
    font-size: 10pt; font-weight: 900; color: #000;
    border-bottom: 2px solid #000;
    padding-bottom: 2px; margin-bottom: 4px;
    width: 100%;
  }
  .header span { font-weight: 500; color: #333; margin-left: 8px; font-size: 9pt; }
  table { width: 100%; border-collapse: collapse; }
  thead tr { background: #000; color: #fff; }
  thead th {
    font-size: 8pt; font-weight: 800; text-transform: uppercase;
    letter-spacing: 0.03em; padding: 3px 4px;
    text-align: left; border: none;
    border-right: 1px solid #444;
  }
  thead th:last-child { border-right: none; }
  thead th.right { text-align: right; }
  tbody tr { border-top: 1px solid #ccc; }
  tbody tr:nth-child(even) { background: #ebebeb; }
  tbody tr:nth-child(odd)  { background: #fff; }
  tbody td {
    font-size: 9.5pt; font-family: Arial, sans-serif;
    font-weight: 600; padding: 3px 4px;
    color: #000; vertical-align: middle;
    border: none;
    border-right: 1px solid #ccc;
  }
  tbody td:last-child { border-right: none; }
  td.comp { font-weight: 800; }
  td.torque {
    font-family: 'Courier New', monospace; font-weight: 900;
    font-size: 10.5pt; text-align: right; white-space: nowrap;
  }
  .unit { font-size: 9.5pt; font-weight: 600; color: #000; }
  .footer {
    margin-top: 4px; font-size: 7pt; font-weight: 500; color: #666;
    display: flex; justify-content: space-between; width: 100%;
  }
</style>
</head>
<body>
<div class="page">
  <div class="header">
    TORQUE — ${selectedRifle.caliber}<span>${selectedRifle.action}</span>
  </div>
  <table>
    <thead>
      <tr>
        <th>Component</th>
        <th>Location</th>
        <th class="right">Torque</th>
        <th>Notes</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <span>Printed ${new Date().toLocaleDateString()}</span>
    <span>${toPrint.length} of ${specs.length} specs</span>
  </div>
</div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=700,height=500');
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 300);
  };

  const resetForm = () => {
    setFormComponent(''); setFormCustomComponent('');
    setFormLocation(''); setFormTorque('');
    setFormUnit('in-lbs'); setFormNotes('');
    setIsAdding(false); setEditingId(null);
  };

  const getComponentName = () => formComponent === 'Other' ? formCustomComponent : formComponent;

  const handleSave = () => {
    const name = getComponentName();
    if (!name || !formTorque || !selectedRifleId) return;

    const now = new Date().toISOString();

    if (editingId) {
      // Update existing spec in place
      setAllSpecs(prev => prev.map(s =>
        s.id === editingId
          ? { ...s, component: name, location: formLocation, torqueValue: formTorque, unit: formUnit, notes: formNotes }
          : s
      ));
    } else {
      // Add new spec
      const spec: TorqueSpec = {
        id: Date.now().toString(),
        userId: '', // filled in by hook from auth context
        rifleId: selectedRifleId,
        component: name,
        location: formLocation,
        torqueValue: formTorque,
        unit: formUnit,
        notes: formNotes,
        createdAt: now,
      };
      setAllSpecs(prev => [spec, ...prev]);
    }
    resetForm();
  };

  const startEdit = (spec: TorqueSpec) => {
    setEditingId(spec.id);
    const isPreset = COMPONENT_PRESETS.includes(spec.component);
    setFormComponent(isPreset ? spec.component : 'Other');
    setFormCustomComponent(isPreset ? '' : spec.component);
    setFormLocation(spec.location);
    setFormTorque(spec.torqueValue);
    setFormUnit(spec.unit);
    setFormNotes(spec.notes);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this torque spec?')) return;
    setAllSpecs(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Torque Specs</h2>

      <div className="flex items-end gap-4">
        <div className="space-y-2 flex-1 max-w-sm">
          <Label className="text-slate-400 text-xs uppercase tracking-widest">Select Rifle</Label>
          <Select value={selectedRifleId} onValueChange={v => { setSelectedRifleId(v); resetForm(); }}>
            <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
              <SelectValue placeholder="Choose a rifle…" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700">
              {rifles.length === 0
                ? <SelectItem value="_none" disabled className="text-slate-500">No rifles in inventory</SelectItem>
                : rifles.map(r => (
                    <SelectItem key={r.id} value={r.id} className="text-white">
                      {r.caliber} — {r.action}
                    </SelectItem>
                  ))
              }
            </SelectContent>
          </Select>
        </div>
        {selectedRifleId && !isAdding && specs.length > 0 && (
          <Button
            onClick={() => { setPrintMode(p => !p); setSelectedForPrint(new Set()); }}
            variant="outline"
            className="border-slate-600 text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <Printer className="w-4 h-4 mr-2" />{printMode ? 'Cancel' : 'Print Card'}
          </Button>
        )}
      </div>

      {!selectedRifleId && (
        <div className="text-center py-16 border-2 border-dashed border-slate-800 rounded-lg">
          <Gauge className="w-12 h-12 mx-auto mb-3 text-slate-700" />
          <p className="text-slate-500 text-sm">Select a rifle to view or add torque specs</p>
        </div>
      )}

      {selectedRifleId && !isAdding && specs.length === 0 && (
        <button
          onClick={() => setIsAdding(true)}
          className="w-full text-center py-16 border-2 border-dashed border-slate-800 rounded-lg hover:border-slate-600 hover:bg-slate-900/40 transition-colors group"
        >
          <Plus className="w-8 h-8 mx-auto mb-3 text-slate-700 group-hover:text-slate-500 transition-colors" />
          <p className="text-slate-500 text-sm group-hover:text-slate-400 transition-colors">Add a torque spec</p>
        </button>
      )}

      {selectedRifleId && isAdding && (
        <div className="p-4 bg-slate-900 border border-slate-700 rounded-md space-y-4">
          <h3 className="text-sm font-semibold text-white">{editingId ? 'Edit Spec' : 'New Torque Spec'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-400 text-xs">Component</Label>
              <Select value={formComponent} onValueChange={setFormComponent}>
                <SelectTrigger className="bg-slate-950 border-slate-700 text-white h-9">
                  <SelectValue placeholder="Select component…" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  {COMPONENT_PRESETS.map(p => (
                    <SelectItem key={p} value={p} className="text-white">{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formComponent === 'Other' && (
                <Input value={formCustomComponent} onChange={e => setFormCustomComponent(e.target.value)} placeholder="Component name" className="bg-slate-950 border-slate-700 text-white h-9 mt-1" />
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-slate-400 text-xs">Location / Identifier</Label>
              <Input value={formLocation} onChange={e => setFormLocation(e.target.value)} placeholder="e.g. Front left screw" className="bg-slate-950 border-slate-700 text-white h-9" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-400 text-xs">Torque Value</Label>
              <Input type="number" step="0.1" value={formTorque} onChange={e => setFormTorque(e.target.value)} placeholder="e.g. 65" className="bg-slate-950 border-slate-700 text-white h-9" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-400 text-xs">Unit</Label>
              <Select value={formUnit} onValueChange={v => setFormUnit(v as TorqueUnit)}>
                <SelectTrigger className="bg-slate-950 border-slate-700 text-white h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="in-lbs" className="text-white">in-lbs</SelectItem>
                  <SelectItem value="ft-lbs" className="text-white">ft-lbs</SelectItem>
                  <SelectItem value="Nm" className="text-white">Nm</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-slate-400 text-xs">Notes</Label>
              <Input value={formNotes} onChange={e => setFormNotes(e.target.value)} placeholder="Thread locker, sequence, etc." className="bg-slate-950 border-slate-700 text-white h-9" />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-amber-600 hover:bg-amber-700 text-white">
              <Save className="w-4 h-4 mr-2" />{editingId ? 'Update' : 'Save'}
            </Button>
            <Button onClick={resetForm} variant="outline" className="border-slate-600 text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-4 h-4 mr-2" />Cancel
            </Button>
          </div>
        </div>
      )}

      {selectedRifleId && !isAdding && (
        <div className="space-y-1">

          {/* Print mode selection bar */}
          {printMode && specs.length > 0 && (
            <div className="flex items-center justify-between px-3 py-2 bg-slate-800 border border-amber-900/40 rounded-md mb-2">
              <div className="flex items-center gap-3">
                <span className="text-xs text-amber-400 font-semibold">Select specs to print:</span>
                <button onClick={selectAllForPrint} className="text-xs text-slate-400 hover:text-white transition-colors">Select all</button>
                <button onClick={clearPrintSelect} className="text-xs text-slate-400 hover:text-white transition-colors">Clear</button>
              </div>
              <Button
                onClick={handlePrint}
                disabled={selectedForPrint.size === 0}
                className="bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-40 disabled:cursor-not-allowed h-7 text-xs px-3"
              >
                <Printer className="w-3.5 h-3.5 mr-1.5" />
                Print {selectedForPrint.size > 0 ? `(${selectedForPrint.size})` : ''}
              </Button>
            </div>
          )}

          {/* Column headers */}
          {specs.length > 0 && (
            <div className="grid gap-2 px-3 pb-1 border-b border-slate-800" style={{ gridTemplateColumns: printMode ? `24px ${TORQUE_COLS}` : TORQUE_COLS }}>
              {printMode && <div />}
              <div className="text-xs text-slate-600 uppercase tracking-widest">Component</div>
              <div className="text-xs text-slate-600 uppercase tracking-widest">Location</div>
              <div className="text-xs text-slate-600 uppercase tracking-widest">Torque</div>
              <div className="text-xs text-slate-600 uppercase tracking-widest">Notes</div>
              <div />
            </div>
          )}

          {specs.length > 0 && (
            specs.map(spec => (
              <div
                key={spec.id}
                className={`grid gap-2 items-center px-3 py-2 rounded-md transition-colors ${
                  printMode && selectedForPrint.has(spec.id)
                    ? 'bg-amber-900/10'
                    : 'hover:bg-slate-900'
                }`}
                style={{
                  gridTemplateColumns: printMode ? `24px ${TORQUE_COLS}` : TORQUE_COLS,
                  // selection outline drawn inside the box so it never changes the row's size
                  boxShadow: printMode && selectedForPrint.has(spec.id) ? 'inset 0 0 0 1px rgba(120,53,15,0.45)' : undefined,
                }}
              >
                {printMode && (
                  <input
                    type="checkbox"
                    checked={selectedForPrint.has(spec.id)}
                    onChange={() => togglePrintSelect(spec.id)}
                    className="w-4 h-4 accent-amber-500 cursor-pointer"
                  />
                )}
                <div>
                  <span className="text-sm text-white truncate block" title={spec.component}>{spec.component}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 truncate block" title={spec.location}>{spec.location || '—'}</span>
                </div>
                <div>
                  <span className="text-sm font-mono font-bold" style={{ color: '#f59e0b' }}>
                    {spec.torqueValue} <span className="text-xs font-normal text-slate-500">{spec.unit}</span>
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 truncate block" title={spec.notes}>{spec.notes || '—'}</span>
                </div>
                <div className="flex justify-end gap-1">
                  <button onClick={() => startEdit(spec)} className="p-1 text-slate-600 hover:text-amber-400 transition-colors">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(spec.id)} className="p-1 text-slate-600 hover:text-red-400 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}

          {/* Clickable add-row at bottom of list */}
          {specs.length > 0 && !printMode && (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full flex items-center justify-center gap-2 py-2 mt-1 rounded-md border border-dashed border-slate-800 text-slate-700 hover:border-slate-600 hover:text-slate-500 hover:bg-slate-900/40 transition-colors text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Add spec
            </button>
          )}
        </div>
      )}
    </div>
  );
}
