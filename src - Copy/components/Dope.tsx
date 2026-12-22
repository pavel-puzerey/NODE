import React, { useState, useRef } from 'react';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Minus, Printer, Crosshair, X, Eraser, Save, FolderOpen, Trash2 } from 'lucide-react';
import { Rifle } from '../types';
import { useDopeCards, useSavedDopeCards, PersistedDopeCard, PersistedSavedDopeCard } from '../hooks/useSupabaseData';

type Unit = 'MOA' | 'MIL';
type CardSize = '3x5' | '4x6' | '5x8' | 'A6';

const CARD_SIZES: Record<CardSize, { label: string; w: string; h: string; fontSize: number; headerSize: number }> = {
  '3x5': { label: '3×5 in',  w: '3in',   h: '5in',   fontSize: 9,   headerSize: 11  },
  '4x6': { label: '4×6 in',  w: '4in',   h: '6in',   fontSize: 11,  headerSize: 13  },
  '5x8': { label: '5×8 in',  w: '5in',   h: '8in',   fontSize: 13,  headerSize: 15  },
  'A6':  { label: 'A6',      w: '105mm', h: '148mm', fontSize: 10,  headerSize: 12  },
};

interface DopeProps {
  rifles: Rifle[];
}

const BASE_DISTANCES = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
const DEFAULT_WIND_SPEEDS: number[] = [5, 10, 15, 20];
const MIN_WIND_COLS = 1;
const MAX_WIND_COLS = 6;

function makeDefaultRows(distances: number[], windColCount: number = DEFAULT_WIND_SPEEDS.length) {
  return distances.map(d => ({
    distance: d,
    elevation: '',
    windage: Array(windColCount).fill('') as string[],
  }));
}

function formatSavedAt(iso: string): string {
  const d = new Date(iso);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function Dope({ rifles }: DopeProps) {
  const [cards, setCards, cardsLoading] = useDopeCards();
  const [savedCards, setSavedCards, savedLoading] = useSavedDopeCards();
  const cardsRef = useRef<PersistedDopeCard[]>([]);
  cardsRef.current = cards;

  const [selectedRifleId, setSelectedRifleId] = useState<string>('');
  const [customDistInput, setCustomDistInput] = useState('');
  const [cardSize, setCardSize] = useState<CardSize>('3x5');

  // Save/load UI state
  const [showSavePanel, setShowSavePanel] = useState(false);
  const [showLoadPanel, setShowLoadPanel] = useState(false);
  const [saveName, setSaveName] = useState('');

  const loading = cardsLoading || savedLoading;

  const selectedCard = cards.find(c => c.rifleId === selectedRifleId) ?? null;
  const selectedRifle = rifles.find(r => r.id === selectedRifleId);
  const maxDistance = selectedCard?.rows[selectedCard.rows.length - 1]?.distance ?? 1000;

  // Saved cards for the currently selected rifle, newest first
  const riflesSavedCards = savedCards
    .filter(s => s.rifleId === selectedRifleId)
    .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());

  const getOrCreateCard = (rifleId: string): PersistedDopeCard => {
    const existing = cardsRef.current.find(c => c.rifleId === rifleId);
    if (existing) return existing;
    const newCard: PersistedDopeCard = {
      id: crypto.randomUUID(),
      userId: '',
      rifleId,
      unit: 'MOA',
      windSpeeds: DEFAULT_WIND_SPEEDS,
      rows: makeDefaultRows(BASE_DISTANCES),
      bullet: '',
      powderCharge: '',
      gunNumber: '',
      createdAt: new Date().toISOString(),
    };
    setCards(prev => [...prev, newCard]);
    return newCard;
  };

  const updateCard = (updated: PersistedDopeCard) => {
    setCards(prev => prev.map(c => c.rifleId === updated.rifleId ? updated : c));
  };

  const handleRifleSelect = (rifleId: string) => {
    setSelectedRifleId(rifleId);
    setShowSavePanel(false);
    setShowLoadPanel(false);
    if (!cardsLoading) {
      getOrCreateCard(rifleId);
    }
  };

  const handleSaveCard = () => {
    if (!selectedCard || !saveName.trim()) return;
    const snapshot: PersistedSavedDopeCard = {
      id: crypto.randomUUID(),
      userId: '',
      rifleId: selectedRifleId,
      name: saveName.trim(),
      savedAt: new Date().toISOString(),
      card: { ...selectedCard },
      createdAt: new Date().toISOString(),
    };
    setSavedCards(prev => [...prev, snapshot]);
    setSaveName('');
    setShowSavePanel(false);
  };

  const handleLoadCard = (snapshot: PersistedSavedDopeCard) => {
    if (!confirm(`Load "${snapshot.name}"? This will replace your current working card for this rifle.`)) return;
    updateCard({ ...snapshot.card, id: selectedCard?.id ?? crypto.randomUUID(), rifleId: selectedRifleId });
    setShowLoadPanel(false);
  };

  const handleDeleteSaved = (id: string) => {
    if (!confirm('Delete this saved card?')) return;
    setSavedCards(prev => prev.filter(s => s.id !== id));
  };

  const handleUnitChange = (unit: Unit) => {
    if (!selectedCard) return;
    updateCard({ ...selectedCard, unit });
  };

  const handleElevationChange = (distance: number, value: string) => {
    if (!selectedCard) return;
    updateCard({
      ...selectedCard,
      rows: selectedCard.rows.map(r =>
        r.distance === distance ? { ...r, elevation: value } : r
      ),
    });
  };

  const handleWindageChange = (distance: number, idx: number, value: string) => {
    if (!selectedCard) return;
    updateCard({
      ...selectedCard,
      rows: selectedCard.rows.map(r => {
        if (r.distance !== distance) return r;
        const newWindage = [...r.windage];
        newWindage[idx] = value;
        return { ...r, windage: newWindage };
      }),
    });
  };

  const handleWindSpeedChange = (idx: number, value: string) => {
    if (!selectedCard) return;
    const parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed < 1 || parsed > 99) return;
    const newSpeeds = [...selectedCard.windSpeeds];
    newSpeeds[idx] = parsed;
    updateCard({ ...selectedCard, windSpeeds: newSpeeds });
  };

  const addWindColumn = () => {
    if (!selectedCard || selectedCard.windSpeeds.length >= MAX_WIND_COLS) return;
    const lastSpeed = selectedCard.windSpeeds[selectedCard.windSpeeds.length - 1] ?? 0;
    const nextSpeed = Math.min(99, lastSpeed + 5);
    updateCard({
      ...selectedCard,
      windSpeeds: [...selectedCard.windSpeeds, nextSpeed],
      rows: selectedCard.rows.map(r => ({ ...r, windage: [...r.windage, ''] })),
    });
  };

  const removeWindColumn = () => {
    if (!selectedCard || selectedCard.windSpeeds.length <= MIN_WIND_COLS) return;
    updateCard({
      ...selectedCard,
      windSpeeds: selectedCard.windSpeeds.slice(0, -1),
      rows: selectedCard.rows.map(r => ({ ...r, windage: r.windage.slice(0, -1) })),
    });
  };

  const addCustomDistance = () => {
    if (!selectedCard || !customDistInput) return;
    const dist = parseInt(customDistInput);
    if (isNaN(dist) || dist <= 0 || dist > 3000) return;
    if (selectedCard.rows.some(r => r.distance === dist)) return;
    const newRows = [...selectedCard.rows, { distance: dist, elevation: '', windage: Array(selectedCard.windSpeeds.length).fill('') as string[] }]
      .sort((a, b) => a.distance - b.distance);
    updateCard({ ...selectedCard, rows: newRows });
    setCustomDistInput('');
  };

  const addDistance = () => {
    if (!selectedCard) return;
    const lastDist = selectedCard.rows.length > 0 ? Math.max(...selectedCard.rows.map(r => r.distance)) : 0;
    const nextDist = lastDist + 100;
    if (nextDist > 3000) return;
    updateCard({
      ...selectedCard,
      rows: [...selectedCard.rows, { distance: nextDist, elevation: '', windage: Array(selectedCard.windSpeeds.length).fill('') as string[] }],
    });
  };

  const clearRowValues = (distance: number) => {
    if (!selectedCard) return;
    updateCard({
      ...selectedCard,
      rows: selectedCard.rows.map(r =>
        r.distance === distance
          ? { ...r, elevation: '', windage: r.windage.map(() => '') }
          : r
      ),
    });
  };

  const clearElevationColumn = () => {
    if (!selectedCard) return;
    updateCard({ ...selectedCard, rows: selectedCard.rows.map(r => ({ ...r, elevation: '' })) });
  };

  const clearWindColumn = (idx: number) => {
    if (!selectedCard) return;
    updateCard({
      ...selectedCard,
      rows: selectedCard.rows.map(r => {
        const newWindage = [...r.windage];
        newWindage[idx] = '';
        return { ...r, windage: newWindage };
      }),
    });
  };

  const removeDistance = (distance: number) => {
    if (!selectedCard) return;
    updateCard({ ...selectedCard, rows: selectedCard.rows.filter(r => r.distance !== distance) });
  };

  const removeLastDistance = () => {
    if (!selectedCard || selectedCard.rows.length <= BASE_DISTANCES.length) return;
    updateCard({ ...selectedCard, rows: selectedCard.rows.slice(0, -1) });
  };

  const clearCard = () => {
    if (!selectedCard) return;
    if (confirm('Clear all DOPE data for this rifle?')) {
      updateCard({ ...selectedCard, rows: makeDefaultRows(selectedCard.rows.map(r => r.distance), selectedCard.windSpeeds.length) });
    }
  };

  const handlePrint = () => {
    if (!selectedCard || !selectedRifle) return;

    const { unit, windSpeeds, rows, bullet, powderCharge, gunNumber } = selectedCard;
    const size = CARD_SIZES[cardSize];

    const isLandscape = cardSize === '3x5' || cardSize === '4x6' || cardSize === '5x8';
    const pageW = isLandscape ? size.h : size.w;
    const pageH = isLandscape ? size.w : size.h;

    const headerParts = [
      `<strong>${selectedRifle.caliber}</strong>`,
      `${unit}`,
      bullet ? bullet : null,
      powderCharge ? powderCharge : null,
      gunNumber ? `Gun# ${gunNumber} mph` : null,
    ].filter(Boolean).join(' &nbsp;·&nbsp; ');

    const tableRows = rows.map(r => `
      <tr>
        <td class="dist">${r.distance}</td>
        <td>${r.elevation || ''}</td>
        ${r.windage.map(w => `<td>${w || ''}</td>`).join('')}
      </tr>
    `).join('');

    const fs = size.fontSize;
    const rowCount = rows.length;
    const colCount = 2 + windSpeeds.length;

    const rowScale = rowCount > 12 ? Math.max(0.6, 12 / rowCount) : 1;
    const colScale = colCount > 6 ? Math.max(0.55, 6 / colCount) : 1;
    const scaleFactor = Math.min(rowScale, colScale);

    const afs = Math.max(5.5, Math.round(fs * scaleFactor * 10) / 10);
    const vPad = rowCount > 14 ? '1px' : '2px';
    const hPad = colCount > 8 ? '1px' : colCount > 6 ? '2px' : '3px';
    const cellPad = `${vPad} ${hPad}`;

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<title>DOPE — ${selectedRifle.caliber}</title>
<style>
  @page { size: ${pageW} ${pageH}; margin: 0.08in 0.1in; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${pageW}; height: ${pageH}; font-family: Arial, Helvetica, sans-serif; font-size: ${afs}pt; background: #fff; color: #000; overflow: hidden; }
  .page { width: 100%; height: 100%; display: flex; flex-direction: column; }
  .header { font-size: ${afs}pt; font-weight: 600; color: #000; border-bottom: 1.5px solid #000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  table { width: 100%; border-collapse: collapse; flex: 1; table-layout: fixed; }
  thead tr { background: #000; color: #fff; }
  thead th { font-size: ${afs}pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.02em; padding: ${cellPad}; text-align: center; border: 1px solid #000; white-space: nowrap; overflow: hidden; }
  thead th.left { text-align: left; }
  tbody tr:nth-child(even) { background: #ddd; }
  tbody tr:nth-child(odd)  { background: #fff; }
  tbody td { font-size: ${afs + 0.5}pt; font-family: 'Courier New', monospace; font-weight: 600; padding: ${cellPad}; text-align: center; border: 1px solid #888; color: #000; white-space: nowrap; overflow: hidden; }
  tbody td.dist { font-weight: 900; text-align: left; }
  .footer { margin-top: 2px; font-size: ${Math.max(5, afs - 2)}pt; font-weight: 500; color: #666; display: flex; justify-content: space-between; flex-shrink: 0; }
</style>
</head>
<body>
<div class="page">
  <div class="header">${headerParts}</div>
  <table>
    <thead>
      <tr>
        <th class="left">${colCount > 7 ? 'YDS' : 'DIST (yd)'}</th>
        <th>${colCount > 7 ? `EL(${unit})` : `ELEV (${unit})`}</th>
        ${windSpeeds.map(s => `<th>${colCount > 7 ? `${s}mph` : `W ${s}mph`}</th>`).join('')}
      </tr>
    </thead>
    <tbody>${tableRows}</tbody>
  </table>
  <div class="footer">
    <span>${new Date().toLocaleDateString()}</span>
    <span>${cardSize}</span>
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

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white">DOPE</h2>
        <p className="text-slate-500 text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">DOPE</h2>

      {/* Rifle selector */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="space-y-2 w-full sm:flex-1 sm:max-w-sm">
          <Label className="text-slate-400 text-xs uppercase tracking-widest">Select Rifle</Label>
          <Select value={selectedRifleId} onValueChange={handleRifleSelect}>
            <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
              <SelectValue placeholder="Choose a rifle…" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700">
              {rifles.length === 0 ? (
                <SelectItem value="_none" disabled className="text-slate-500">No rifles in inventory</SelectItem>
              ) : (
                rifles.map(r => (
                  <SelectItem key={r.id} value={r.id} className="text-white">
                    {r.caliber} — {r.action}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        {selectedCard && (
          <div className="space-y-2">
            <Label className="text-slate-400 text-xs uppercase tracking-widest">Unit</Label>
            <div className="flex gap-1 bg-slate-900 border border-slate-700 rounded-md p-1">
              {(['MOA', 'MIL'] as Unit[]).map(u => (
                <button
                  key={u}
                  onClick={() => handleUnitChange(u)}
                  className={`px-4 py-1.5 rounded text-xs font-bold uppercase tracking-widest transition-colors ${
                    selectedCard.unit === u ? 'text-slate-900' : 'text-slate-500 hover:text-white'
                  }`}
                  style={selectedCard.unit === u ? { backgroundColor: '#f59e0b' } : {}}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* No rifle selected */}
      {!selectedRifleId && (
        <div className="text-center py-16 border-2 border-dashed border-slate-800 rounded-lg">
          <Crosshair className="w-12 h-12 mx-auto mb-3 text-slate-700" />
          <p className="text-slate-500 text-sm">Select a rifle above to view or enter DOPE</p>
        </div>
      )}

      {/* DOPE table */}
      {selectedCard && selectedRifle && (
        <div className="space-y-3">

          {/* ── Control panel ── */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-3">

            {/* Rifle name + action buttons */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-sm font-bold text-white tracking-wide">
                {selectedRifle.caliber} — {selectedRifle.action}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {/* Save button */}
                <button
                  onClick={() => { setShowSavePanel(p => !p); setShowLoadPanel(false); }}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md transition-colors border ${
                    showSavePanel
                      ? 'text-white bg-slate-700 border-slate-600'
                      : 'text-slate-300 border-slate-600 bg-slate-800 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <Save className="w-3.5 h-3.5" />Save
                </button>
                {/* Load button */}
                <button
                  onClick={() => { setShowLoadPanel(p => !p); setShowSavePanel(false); }}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md transition-colors border ${
                    showLoadPanel
                      ? 'text-white bg-slate-700 border-slate-600'
                      : 'text-slate-300 border-slate-600 bg-slate-800 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Load {riflesSavedCards.length > 0 && <span className="ml-1 text-amber-400">({riflesSavedCards.length})</span>}
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 bg-amber-500 hover:bg-amber-400 px-3 py-1.5 rounded-md transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print {CARD_SIZES[cardSize].label}
                </button>
                <button
                  onClick={clearCard}
                  className="flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 border border-red-900/50 bg-red-950/20 hover:bg-red-950/40 px-3 py-1.5 rounded-md transition-colors"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* ── Save panel ── */}
            {showSavePanel && (
              <div className="border-t border-slate-800 pt-3">
                <p className="text-xs text-slate-400 mb-2">Save a snapshot of this card with a name so you can reload it later.</p>
                <div className="flex items-center gap-2">
                  <Input
                    value={saveName}
                    onChange={e => setSaveName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleSaveCard(); }}
                    placeholder="e.g. Nationals 2026, 140gr Berger, Altitude 4500ft…"
                    className="bg-slate-950 border-slate-700 text-white h-9 text-sm flex-1"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveCard}
                    disabled={!saveName.trim()}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-2 rounded-md transition-colors flex-shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />Save
                  </button>
                  <button onClick={() => setShowSavePanel(false)} className="text-slate-500 hover:text-white transition-colors p-2">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ── Load panel ── */}
            {showLoadPanel && (
              <div className="border-t border-slate-800 pt-3 space-y-2">
                {riflesSavedCards.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">No saved cards for this rifle yet. Use the Save button to store snapshots.</p>
                ) : (
                  <>
                    <p className="text-xs text-slate-400 mb-2">Click a card to load it into the editor.</p>
                    <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                      {riflesSavedCards.map(snapshot => (
                        <div
                          key={snapshot.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-950 border border-slate-800 rounded-md hover:border-amber-900/50 transition-colors group"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-white truncate">{snapshot.name}</p>
                            <p className="text-xs text-slate-500">
                              {formatSavedAt(snapshot.savedAt)} · {snapshot.card.unit} · {snapshot.card.rows.length} distances · {snapshot.card.windSpeeds.length} wind cols
                              {snapshot.card.bullet ? ` · ${snapshot.card.bullet}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              onClick={() => handleLoadCard(snapshot)}
                              className="text-xs font-semibold text-amber-400 hover:text-amber-300 border border-amber-900/50 bg-amber-950/20 hover:bg-amber-950/40 px-2.5 py-1 rounded transition-colors"
                            >
                              Load
                            </button>
                            <button
                              onClick={() => handleDeleteSaved(snapshot.id)}
                              className="p-1.5 text-slate-600 hover:text-red-400 transition-colors"
                              title="Delete this saved card"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                <div className="flex justify-end pt-1">
                  <button onClick={() => setShowLoadPanel(false)} className="text-xs text-slate-500 hover:text-white transition-colors">Close</button>
                </div>
              </div>
            )}

            <div className="border-t border-slate-800" />

            {/* Load info row */}
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
              <div className="space-y-1">
                <Label className="text-slate-500 text-[10px] uppercase tracking-widest">Bullet</Label>
                <input
                  type="text"
                  value={selectedCard.bullet || ''}
                  onChange={e => updateCard({ ...selectedCard, bullet: e.target.value })}
                  placeholder="e.g. 140gr Berger Hybrid"
                  className="h-7 text-xs font-mono bg-slate-950 border border-slate-700 rounded px-2 text-white placeholder-slate-600 focus:outline-none focus:border-amber-600 w-48 block"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-500 text-[10px] uppercase tracking-widest">Charge</Label>
                <input
                  type="text"
                  value={selectedCard.powderCharge || ''}
                  onChange={e => updateCard({ ...selectedCard, powderCharge: e.target.value })}
                  placeholder="e.g. 41.5gr H4350"
                  className="h-7 text-xs font-mono bg-slate-950 border border-slate-700 rounded px-2 text-white placeholder-slate-600 focus:outline-none focus:border-amber-600 w-40 block"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-500 text-[10px] uppercase tracking-widest">Gun # / Wind Coeff.</Label>
                <div className="flex items-center">
                  <input
                    type="number"
                    step="0.1"
                    value={selectedCard.gunNumber || ''}
                    onChange={e => updateCard({ ...selectedCard, gunNumber: e.target.value })}
                    placeholder="e.g. 9"
                    className="h-7 text-xs font-mono bg-slate-950 border border-slate-700 rounded-l px-2 text-white placeholder-slate-600 focus:outline-none focus:border-amber-600 w-16"
                  />
                  <span className="h-7 flex items-center px-2 text-xs text-slate-500 bg-slate-950 border border-l-0 border-slate-700 rounded-r">mph</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800" />

            {/* Card setup row */}
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
              <div className="space-y-1">
                <Label className="text-slate-500 text-[10px] uppercase tracking-widest">Card Size</Label>
                <div className="flex gap-1 bg-slate-950 border border-slate-700 rounded p-0.5">
                  {(Object.keys(CARD_SIZES) as CardSize[]).map(sz => (
                    <button key={sz} onClick={() => setCardSize(sz)}
                      className={`px-2 py-1 rounded text-[10px] font-bold transition-colors ${cardSize === sz ? 'text-slate-900' : 'text-slate-500 hover:text-white'}`}
                      style={cardSize === sz ? { backgroundColor: '#f59e0b' } : {}}>
                      {CARD_SIZES[sz].label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-slate-500 text-[10px] uppercase tracking-widest">Wind Columns</Label>
                <div className="flex items-center gap-1 bg-slate-950 border border-slate-700 rounded p-0.5 h-[30px]">
                  <button
                    onClick={removeWindColumn}
                    disabled={selectedCard.windSpeeds.length <= MIN_WIND_COLS}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono text-amber-400 w-6 text-center">{selectedCard.windSpeeds.length}</span>
                  <button
                    onClick={addWindColumn}
                    disabled={selectedCard.windSpeeds.length >= MAX_WIND_COLS}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Column headers */}
          <div
            className="grid gap-1 px-2 pb-1 border-b border-slate-800 items-end"
            style={{ gridTemplateColumns: `1fr 1fr ${selectedCard.windSpeeds.map(() => '1fr').join(' ')}` }}
          >
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest pb-1">Distance (yds)</div>
            <div className="flex items-center gap-1 pb-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Elevation ({selectedCard.unit})</span>
              <button onClick={clearElevationColumn} className="text-slate-700 hover:text-amber-400 transition-colors flex-shrink-0" title="Clear all elevation values">
                <Eraser className="w-3 h-3" />
              </button>
            </div>
            {selectedCard.windSpeeds.map((speed, idx) => (
              <div key={idx} className="flex flex-col items-center gap-0.5">
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={speed}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleWindSpeedChange(idx, e.target.value)}
                    className="w-14 h-7 text-center text-xs font-mono font-bold bg-slate-950 border border-slate-700 rounded text-amber-400 focus:outline-none focus:border-amber-600"
                  />
                  <button onClick={() => clearWindColumn(idx)} className="text-slate-700 hover:text-amber-400 transition-colors flex-shrink-0" title="Clear this wind column">
                    <Eraser className="w-3 h-3" />
                  </button>
                </div>
                <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">mph</span>
              </div>
            ))}
          </div>

          {/* Rows */}
          <div className="space-y-1">
            {selectedCard.rows.map((row) => (
              <div
                key={row.distance}
                className="grid gap-1 items-center px-2 py-1 rounded-md hover:bg-slate-900 transition-colors"
                style={{ gridTemplateColumns: `1fr 1fr ${selectedCard.windSpeeds.map(() => '1fr').join(' ')}` }}
              >
                <div className="flex items-center gap-1">
                  <span
                    className="text-xs font-bold font-mono px-1.5 py-0.5 rounded border flex-1 text-center"
                    style={{ color: '#f59e0b', borderColor: 'rgba(245,158,11,0.3)', backgroundColor: 'rgba(245,158,11,0.05)' }}
                  >
                    {row.distance}
                  </span>
                  <button onClick={() => clearRowValues(row.distance)} className="text-slate-700 hover:text-amber-400 transition-colors flex-shrink-0" title="Clear this row">
                    <Eraser className="w-3 h-3" />
                  </button>
                  <button onClick={() => removeDistance(row.distance)} className="text-slate-700 hover:text-red-400 transition-colors flex-shrink-0" title="Remove this distance">
                    <X className="w-3 h-3" />
                  </button>
                </div>

                <div>
                  <Input
                    value={row.elevation}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleElevationChange(row.distance, e.target.value)}
                    placeholder="—"
                    className="h-8 text-sm font-mono bg-slate-950 border-slate-800 text-white focus:border-amber-600 placeholder:text-slate-700 text-center px-1"
                  />
                </div>

                {row.windage.map((w, idx) => (
                  <div key={idx}>
                    <Input
                      value={w}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleWindageChange(row.distance, idx, e.target.value)}
                      placeholder="—"
                      className="h-8 text-sm font-mono bg-slate-950 border-slate-800 text-sky-300 focus:border-sky-600 placeholder:text-slate-700 text-center px-1"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Add / remove distance buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-2 px-2">
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={3000}
                value={customDistInput}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomDistInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addCustomDistance(); }}
                placeholder="Custom yd"
                className="w-24 h-8 text-xs font-mono text-center bg-slate-950 border border-slate-700 rounded px-2 text-white placeholder-slate-600 focus:outline-none focus:border-amber-600"
              />
              <button
                onClick={addCustomDistance}
                disabled={!customDistInput || parseInt(customDistInput) <= 0 || parseInt(customDistInput) > 3000}
                className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-md disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />Add
              </button>
            </div>
            <button
              onClick={addDistance}
              disabled={maxDistance >= 3000}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-300 border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 rounded-md disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {maxDistance < 3000 ? '100 yd' : 'Max 3000 yd'}
            </button>
            {selectedCard.rows.length > BASE_DISTANCES.length && (
              <button
                onClick={removeLastDistance}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-400 border border-slate-700 hover:border-red-900/50 bg-slate-900 hover:bg-red-950/20 px-2.5 py-1.5 rounded-md transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
                Remove {maxDistance} yd
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
