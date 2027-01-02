import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Trash2, ChevronDown, ChevronUp, Plus, Wrench } from 'lucide-react';
import { Rifle } from '../types';
import { useCleaningLog, CleaningEntry } from '../hooks/useSupabaseData';
import { RowHeader, Cell } from './ui/RowGrid';
import { CloseButton } from './ui/CloseButton';

const CLEAN_COLS = '16px 130px 84px minmax(0,1fr) 56px';
const CLEAN_COLS_SM = '16px 112px minmax(0,1fr) 56px';

interface CleaningLogProps {
  rifles: Rifle[];
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  if (!y || !m || !d) return dateStr;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[parseInt(m, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
}

function getYear(dateStr: string): string {
  return dateStr ? dateStr.slice(0, 4) : 'Unknown';
}

export function CleaningLog({ rifles }: CleaningLogProps) {
  const [allEntries, setAllEntries, loading] = useCleaningLog();

  const [selectedRifleId, setSelectedRifleId] = useState<string>(rifles[0]?.id || '');
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null);
  const [collapsedYears, setCollapsedYears] = useState<Set<string>>(new Set());

  // Add form state
  const [adding, setAdding] = useState(false);
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newRounds, setNewRounds] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const entries = allEntries
    .filter(e => e.rifleId === selectedRifleId)
    .sort((a, b) => b.date.localeCompare(a.date));

  // Group by year
  const byYear = entries.reduce<Record<string, CleaningEntry[]>>((acc, e) => {
    const yr = getYear(e.date);
    (acc[yr] = acc[yr] || []).push(e);
    return acc;
  }, {});
  const years = Object.keys(byYear).sort((a, b) => parseInt(b) - parseInt(a));

  const toggleYear = (yr: string) => {
    setCollapsedYears(prev => {
      const n = new Set(prev);
      n.has(yr) ? n.delete(yr) : n.add(yr);
      return n;
    });
  };

  const handleAdd = () => {
    if (!newDate || !selectedRifleId) return;
    const entry: CleaningEntry = {
      id: crypto.randomUUID(),
      userId: '',
      rifleId: selectedRifleId,
      date: newDate,
      roundsSinceLast: newRounds.trim(),
      notes: newNotes.trim(),
      createdAt: new Date().toISOString(),
    };
    setAllEntries(prev => [...prev, entry]);
    setAdding(false);
    setNewRounds('');
    setNewNotes('');
    setNewDate(new Date().toISOString().slice(0, 10));
  };

  const handleDelete = (id: string) => {
    setAllEntries(prev => prev.filter(e => e.id !== id));
  };

  const selectedRifle = rifles.find(r => r.id === selectedRifleId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Cleaning Log</h2>
      </div>

      {/* Rifle selector */}
      {rifles.length > 0 && (
        <div className="space-y-2 max-w-sm">
          <Label className="text-slate-400 text-xs uppercase tracking-widest">Select Rifle</Label>
          <Select value={selectedRifleId} onValueChange={v => { setSelectedRifleId(v); setAdding(false); }}>
            <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
              <SelectValue placeholder="Choose a rifle…" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700 max-h-60 overflow-y-auto">
              {rifles.map(r => (
                <SelectItem key={r.id} value={r.id} className="text-white">
                  {r.caliber} — {r.action}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {rifles.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-800 rounded-lg">
          <Wrench className="w-10 h-10 mx-auto mb-3 text-slate-700" />
          <p className="text-slate-500 text-sm">Add rifles in the Inventory module first</p>
        </div>
      ) : loading ? (
        <p className="text-slate-500 text-sm">Loading…</p>
      ) : (
        <div className="space-y-4">
          {/* Add entry form */}
          {adding ? (
            <div className="relative border border-slate-700 rounded-lg p-4 bg-slate-900 space-y-3">
              <CloseButton onClick={() => setAdding(false)} label="Close form" />
              <p className="text-sm font-semibold text-white pr-8">Log Cleaning — {selectedRifle?.caliber}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-400">Date</Label>
                  <Input
                    type="date"
                    value={newDate}
                    onChange={e => setNewDate(e.target.value)}
                    className="bg-slate-800 border-slate-600 text-white h-9 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-400">Rounds Since Last Cleaning</Label>
                  <Input
                    type="number"
                    min={0}
                    value={newRounds}
                    onChange={e => setNewRounds(e.target.value)}
                    placeholder="e.g. 150"
                    className="bg-slate-800 border-slate-600 text-white h-9 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-400">Notes</Label>
                <Input
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  placeholder="Solvent used, patches to clear, observations…"
                  className="bg-slate-800 border-slate-600 text-white h-9 text-sm"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAdding(false)}
                  className="text-slate-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleAdd}
                  disabled={!newDate}
                  className="bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-40"
                >
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-500 hover:text-white hover:border-slate-500 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Log Cleaning
            </button>
          )}

          {/* Entries grouped by year */}
          {years.length === 0 ? (
            <div className="text-center py-10 text-slate-600 text-sm">
              No cleanings logged yet for this rifle.
            </div>
          ) : (
            years.map(yr => (
              <div key={yr} className="border border-slate-800 rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleYear(yr)}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-900 hover:bg-slate-800 transition-colors text-left"
                >
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{yr}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">{byYear[yr].length} session{byYear[yr].length !== 1 ? 's' : ''}</span>
                    {collapsedYears.has(yr)
                      ? <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                      : <ChevronUp className="w-3.5 h-3.5 text-slate-600" />}
                  </div>
                </button>

                {!collapsedYears.has(yr) && (
                  <div>
                    <div className="pt-2 bg-slate-950"><RowHeader cols={CLEAN_COLS} labels={['', 'Date', { text: 'Rounds', right: true }, 'Notes', '']} pad={16} /></div>
                  <div className="divide-y divide-slate-800">
                    {byYear[yr].map(entry => (
                      <div key={entry.id}>
                        <button
                          className="node-row-grid w-full px-4 py-3 hover:bg-slate-900 transition-colors text-left"
                          style={{ ['--cols' as any]: CLEAN_COLS, ['--cols-sm' as any]: CLEAN_COLS_SM }}
                          onClick={() => setExpandedEntryId(expandedEntryId === entry.id ? null : entry.id)}
                        >
                          <Wrench className="w-3.5 h-3.5 text-amber-500" />
                          <span className="text-sm font-medium text-white truncate">{formatDate(entry.date)}</span>
                          <Cell mono className="node-right">{entry.roundsSinceLast ? `${entry.roundsSinceLast} rds` : ''}</Cell>
                          <Cell className="node-hide-sm">{entry.notes}</Cell>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={e => { e.stopPropagation(); handleDelete(entry.id); }}
                              className="p-1 text-slate-700 hover:text-red-400 transition-colors"
                              aria-label="Delete entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            {expandedEntryId === entry.id
                              ? <ChevronUp className="w-3.5 h-3.5 text-slate-600" />
                              : <ChevronDown className="w-3.5 h-3.5 text-slate-600" />}
                          </div>
                        </button>

                        {expandedEntryId === entry.id && (
                          <div className="px-4 pb-4 pt-1 bg-slate-950 space-y-2">
                            {entry.roundsSinceLast && (
                              <p className="text-xs text-slate-400">
                                <span className="font-semibold text-slate-300">Rounds since last cleaning:</span>{' '}
                                {entry.roundsSinceLast}
                              </p>
                            )}
                            {entry.notes && (
                              <p className="text-xs text-slate-400">
                                <span className="font-semibold text-slate-300">Notes:</span>{' '}
                                {entry.notes}
                              </p>
                            )}
                            {!entry.roundsSinceLast && !entry.notes && (
                              <p className="text-xs text-slate-600 italic">No additional details</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
