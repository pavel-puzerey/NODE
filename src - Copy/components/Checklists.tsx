import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useChecklistItems, PersistedChecklistItem } from '../hooks/useSupabaseData';
import { Plus, Trash2, GripVertical, CheckSquare, Square, ChevronDown, ChevronUp, ListChecks, RotateCcw, X, Pencil, Printer, Mail, MessageSquare } from 'lucide-react';

type ChecklistKind = 'packing' | 'pre-stage' | 'shooting' | 'post-mortem' | 'post-match';

const CHECKLIST_DEFS: { kind: ChecklistKind; label: string; description: string }[] = [
  { kind: 'packing',      label: 'Packing Checklist',     description: 'Gear, ammo, and tools to bring to the range or match' },
  { kind: 'pre-stage',    label: 'Pre-Stage Checklist',   description: 'Before stepping up to the line' },
  { kind: 'shooting',     label: 'Shooting Checklist',    description: 'During the string — position, breathing, follow-through' },
  { kind: 'post-mortem',  label: 'Post-Mortem Checklist', description: 'Review immediately after a stage or session' },
  { kind: 'post-match',   label: 'Post-Match Checklist',  description: 'Cleanup, notes, and gear teardown after the match' },
];

const DEFAULT_ITEMS: Record<ChecklistKind, string[]> = {
  'packing':     ['Rifle(s) and cases', 'Ammo (factory + handloads)', 'Optics / spare batteries', 'Data book / DOPE cards', 'Shooting mat / bipod', 'Ear and eye protection', 'Spotting scope', 'Wind meter', 'Tools / multi-tool', 'Water and snacks'],
  'pre-stage':   ['Confirm zero', 'Read stage briefing', 'Range distances and verify with rangefinder', 'Dial or hold confirmed', 'Wind call made', 'Position rehearsed (dry)', 'Mag/ammo count verified'],
  'shooting':    ['Natural point of aim checked', 'Breathing controlled', 'Trigger press — straight back', 'Follow-through after shot', 'Call your shot', 'Adjust for wind/spotter calls'],
  'post-mortem': ['Record actual hits/misses', 'Note wind call accuracy', 'Note position issues', 'Record any equipment issues', 'What would I do differently'],
  'post-match':  ['Clean rifle(s)', 'Log round count', 'Update DOPE with confirmed data', 'Restock ammo/consumables', 'Pack list review for next time', 'Submit scores / check standings'],
};

function makeDefaultItems(kind: ChecklistKind): PersistedChecklistItem[] {
  return DEFAULT_ITEMS[kind].map((text, i) => ({
    id: `${kind}-default-${i}`,
    userId: '',
    kind,
    text,
    checked: false,
    position: i,
    createdAt: new Date().toISOString(),
  }));
}

export function Checklists() {
  const [allItems, setAllItems, loading] = useChecklistItems();
  const [seeded, setSeeded] = useState(false);

  const [expanded, setExpanded] = useState<Set<ChecklistKind>>(new Set(['packing']));
  const [newItemText, setNewItemText] = useState<Record<string, string>>({});
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [shareMenuKind, setShareMenuKind] = useState<ChecklistKind | null>(null);
  const dragItem = useRef<{ kind: ChecklistKind; id: string } | null>(null);
  const dragOverId = useRef<string | null>(null);
  const [dragOverState, setDragOverState] = useState<string | null>(null);

  // Seed defaults on first load if no items exist for a kind
  useEffect(() => {
    if (loading || seeded) return;
    setSeeded(true);
    const hasAny = allItems.length > 0;
    if (hasAny) return;
    // First load — seed all defaults
    const defaults: PersistedChecklistItem[] = CHECKLIST_DEFS.flatMap(d => makeDefaultItems(d.kind));
    setAllItems(prev => [...prev, ...defaults]);
  }, [loading, seeded, allItems.length]);

  const getItems = (kind: ChecklistKind): PersistedChecklistItem[] =>
    allItems.filter(i => i.kind === kind).sort((a, b) => a.position - b.position);

  const toggleExpanded = (kind: ChecklistKind) => {
    setExpanded(prev => { const n = new Set(prev); n.has(kind) ? n.delete(kind) : n.add(kind); return n; });
  };

  const toggleItem = (id: string) => {
    setAllItems(prev => prev.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  };

  const addItem = (kind: ChecklistKind) => {
    const text = (newItemText[kind] || '').trim();
    if (!text) return;
    const items = getItems(kind);
    const maxPos = items.length > 0 ? Math.max(...items.map(i => i.position)) : -1;
    const item: PersistedChecklistItem = {
      id: crypto.randomUUID(),
      userId: '',
      kind,
      text,
      checked: false,
      position: maxPos + 1,
      createdAt: new Date().toISOString(),
    };
    setAllItems(prev => [...prev, item]);
    setNewItemText(prev => ({ ...prev, [kind]: '' }));
  };

  const deleteItem = (id: string) => {
    setAllItems(prev => prev.filter(i => i.id !== id));
  };

  const resetChecked = (kind: ChecklistKind) => {
    setAllItems(prev => prev.map(i => i.kind === kind ? { ...i, checked: false } : i));
  };

  const restoreDefaults = (kind: ChecklistKind) => {
    const def = CHECKLIST_DEFS.find(d => d.kind === kind)!;
    if (!confirm(`Reset "${def.label}" to the default item list? This removes any custom items you've added.`)) return;
    const defaults = makeDefaultItems(kind);
    setAllItems(prev => [...prev.filter(i => i.kind !== kind), ...defaults]);
  };

  const startEditItem = (item: PersistedChecklistItem) => {
    setEditingItemId(item.id);
    setEditingText(item.text);
  };

  const saveEditItem = () => {
    const text = editingText.trim();
    if (!text) { setEditingItemId(null); return; }
    setAllItems(prev => prev.map(i => i.id === editingItemId ? { ...i, text } : i));
    setEditingItemId(null);
    setEditingText('');
  };

  const handleDragStart = (kind: ChecklistKind, id: string) => { dragItem.current = { kind, id }; };
  const handleDragOver = (e: React.DragEvent, id: string) => { e.preventDefault(); dragOverId.current = id; setDragOverState(id); };
  const handleDragEnd = (kind: ChecklistKind) => {
    const from = dragItem.current;
    const overId = dragOverId.current;
    dragItem.current = null; dragOverId.current = null; setDragOverState(null);
    if (!from || !overId || from.id === overId || from.kind !== kind) return;
    setAllItems(prev => {
      const kindItems = prev.filter(i => i.kind === kind).sort((a, b) => a.position - b.position);
      const fromIdx = kindItems.findIndex(i => i.id === from.id);
      const toIdx = kindItems.findIndex(i => i.id === overId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const reordered = [...kindItems];
      const [moved] = reordered.splice(fromIdx, 1);
      reordered.splice(toIdx, 0, moved);
      const updated = reordered.map((item, idx) => ({ ...item, position: idx }));
      return [...prev.filter(i => i.kind !== kind), ...updated];
    });
  };

  const moveItem = (kind: ChecklistKind, id: string, dir: -1 | 1) => {
    setAllItems(prev => {
      const kindItems = prev.filter(i => i.kind === kind).sort((a, b) => a.position - b.position);
      const idx = kindItems.findIndex(i => i.id === id);
      const newIdx = idx + dir;
      if (idx === -1 || newIdx < 0 || newIdx >= kindItems.length) return prev;
      [kindItems[idx], kindItems[newIdx]] = [kindItems[newIdx], kindItems[idx]];
      const updated = kindItems.map((item, i) => ({ ...item, position: i }));
      return [...prev.filter(i => i.kind !== kind), ...updated];
    });
  };

  const handlePrint = (kind: ChecklistKind, size: 'card' | 'page') => {
    const def = CHECKLIST_DEFS.find(d => d.kind === kind)!;
    const items = getItems(kind);
    if (items.length === 0) return;
    const isCard = size === 'card';
    const pageSize = isCard ? '5in 3in' : '8.5in 11in';
    const margin = isCard ? '0.1in 0.13in' : '0.5in';
    const baseFs = isCard ? 9.5 : 13;
    const headerFs = isCard ? 11 : 20;
    const usableHeightPt = isCard ? (3 * 72 - 30 - 28) : (11 * 72 - 72 - 50);
    const rowHeightPt = baseFs * 1.9;
    const rowsPerColumn = Math.floor(usableHeightPt / rowHeightPt);
    const needsTwoColumns = !isCard && items.length > rowsPerColumn;
    const buildRows = (list: PersistedChecklistItem[]) => list.map(item => `<tr><td class="box"></td><td class="text">${item.text}</td></tr>`).join('');
    let bodyContent: string;
    if (needsTwoColumns) {
      const mid = Math.ceil(items.length / 2);
      bodyContent = `<div class="columns"><table class="col"><tbody>${buildRows(items.slice(0, mid))}</tbody></table><table class="col"><tbody>${buildRows(items.slice(mid))}</tbody></table></div>`;
    } else {
      bodyContent = `<table><tbody>${buildRows(items)}</tbody></table>`;
    }
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${def.label}</title><style>@page{size:${pageSize};margin:${margin}}*{box-sizing:border-box;margin:0;padding:0}html,body{font-family:Arial,Helvetica,sans-serif;font-size:${baseFs}pt;color:#000}.header{font-size:${headerFs}pt;font-weight:900;color:#000;border-bottom:2px solid #000;padding-bottom:${isCard?3:6}px;margin-bottom:${isCard?4:10}px;text-transform:uppercase;letter-spacing:.02em}.columns{display:flex;gap:.4in}table{width:100%;border-collapse:collapse}table.col{flex:1;min-width:0}tbody tr{border-top:1px solid #ccc}tbody tr:first-child{border-top:none}td{padding:${isCard?'3px 4px':'7px 6px'};vertical-align:middle}td.box{width:${isCard?'14px':'22px'};padding-right:${isCard?6:10}px}td.box::before{content:'';display:block;width:${isCard?'11px':'16px'};height:${isCard?'11px':'16px'};border:2px solid #000}td.text{font-size:${baseFs}pt;font-weight:600}.footer{margin-top:${isCard?4:14}px;font-size:${isCard?6.5:9}pt;font-weight:500;color:#666}</style></head><body><div class="header">${def.label}</div>${bodyContent}<div class="footer">Printed ${new Date().toLocaleDateString()}</div></body></html>`;
    const win = window.open('', '_blank', 'width=700,height=500');
    if (!win) return;
    win.document.write(html); win.document.close(); win.focus();
    setTimeout(() => { win.print(); }, 300);
  };

  const buildShareText = (kind: ChecklistKind): string => {
    const def = CHECKLIST_DEFS.find(d => d.kind === kind)!;
    const items = getItems(kind);
    return `${def.label}\n\n${items.map(i => `${i.checked ? '[x]' : '[ ]'} ${i.text}`).join('\n')}`;
  };
  const shareEmail = (kind: ChecklistKind) => {
    const def = CHECKLIST_DEFS.find(d => d.kind === kind)!;
    window.location.href = `mailto:?subject=${encodeURIComponent(def.label)}&body=${encodeURIComponent(buildShareText(kind))}`;
    setShareMenuKind(null);
  };
  const shareSms = (kind: ChecklistKind) => {
    window.location.href = `sms:?body=${encodeURIComponent(buildShareText(kind))}`;
    setShareMenuKind(null);
  };

  if (loading) return <div className="text-slate-500 text-sm py-8 text-center">Loading…</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Checklists</h2>
      </div>

      <div className="space-y-3">
        {CHECKLIST_DEFS.map(def => {
          const items = getItems(def.kind);
          const isOpen = expanded.has(def.kind);
          const checkedCount = items.filter(i => i.checked).length;

          return (
            <div key={def.kind} className="border border-slate-800 rounded-lg overflow-hidden">
              <button
                className="w-full flex items-center justify-between px-4 py-3 bg-slate-900 hover:bg-slate-800 transition-colors text-left"
                onClick={() => toggleExpanded(def.kind)}
              >
                <div className="flex items-center gap-3">
                  <ListChecks className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <div>
                    <span className="text-sm font-semibold text-white">{def.label}</span>
                    <p className="text-xs text-slate-500">{def.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs text-slate-500 font-mono">{checkedCount}/{items.length}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </div>
              </button>

              {isOpen && (
                <div className="bg-slate-950 p-4 space-y-3">
                  {/* Action row */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 relative">
                      <div className="flex gap-1 bg-slate-900 border border-slate-700 rounded p-0.5">
                        <button onClick={() => handlePrint(def.kind, 'card')} className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                          <Printer className="w-3 h-3" />3×5
                        </button>
                        <button onClick={() => handlePrint(def.kind, 'page')} className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                          <Printer className="w-3 h-3" />8.5×11
                        </button>
                      </div>
                      <button
                        onClick={() => setShareMenuKind(shareMenuKind === def.kind ? null : def.kind)}
                        className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold text-slate-400 hover:text-white border border-slate-700 hover:bg-slate-800 transition-colors"
                      >
                        Share
                      </button>
                      {shareMenuKind === def.kind && (
                        <div className="absolute top-full left-0 mt-1 z-10 bg-slate-900 border border-slate-700 rounded-md shadow-lg overflow-hidden min-w-[140px]">
                          <button onClick={() => shareEmail(def.kind)} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                            <Mail className="w-3.5 h-3.5" />Email
                          </button>
                          <button onClick={() => shareSms(def.kind)} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors border-t border-slate-800">
                            <MessageSquare className="w-3.5 h-3.5" />Text Message
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={() => resetChecked(def.kind)} className="flex items-center gap-1 text-xs text-slate-500 hover:text-white transition-colors">
                        <RotateCcw className="w-3 h-3" />Uncheck all
                      </button>
                      <button onClick={() => restoreDefaults(def.kind)} className="text-xs text-slate-500 hover:text-red-400 transition-colors">
                        Restore defaults
                      </button>
                    </div>
                  </div>

                  {/* Items */}
                  {items.length === 0 ? (
                    <div className="text-center py-6 border-2 border-dashed border-slate-800 rounded-lg">
                      <p className="text-slate-600 text-xs">No items yet — add one below</p>
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      {items.map((item, idx) => (
                        <div
                          key={item.id}
                          draggable={editingItemId !== item.id}
                          onDragStart={() => handleDragStart(def.kind, item.id)}
                          onDragOver={(e) => handleDragOver(e, item.id)}
                          onDragEnd={() => handleDragEnd(def.kind)}
                          className={`flex items-center gap-1.5 px-1 py-1.5 rounded-md transition-colors group ${dragOverState === item.id ? 'bg-amber-900/20 border border-amber-700/40' : 'hover:bg-slate-900'}`}
                        >
                          <span className="cursor-grab active:cursor-grabbing text-slate-700 group-hover:text-slate-500 flex-shrink-0">
                            <GripVertical className="w-3.5 h-3.5" />
                          </span>
                          <button onClick={() => toggleItem(item.id)} className="flex-shrink-0">
                            {item.checked ? <CheckSquare className="w-4 h-4 text-amber-500" /> : <Square className="w-4 h-4 text-slate-600" />}
                          </button>

                          {editingItemId === item.id ? (
                            <Input
                              autoFocus
                              value={editingText}
                              onChange={e => setEditingText(e.target.value)}
                              onKeyDown={e => { if (e.key === 'Enter') saveEditItem(); if (e.key === 'Escape') setEditingItemId(null); }}
                              onBlur={saveEditItem}
                              className="flex-1 h-7 text-sm bg-slate-800 border-amber-600 text-white"
                            />
                          ) : (
                            <span
                              onClick={() => startEditItem(item)}
                              className={`text-sm flex-1 cursor-text ${item.checked ? 'text-slate-600 line-through' : 'text-slate-200'}`}
                            >
                              {item.text}
                            </span>
                          )}

                          <div className="flex items-center flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => moveItem(def.kind, item.id, -1)} disabled={idx === 0} className="p-1 text-slate-600 hover:text-white disabled:opacity-20 disabled:hover:text-slate-600 transition-colors">
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => moveItem(def.kind, item.id, 1)} disabled={idx === items.length - 1} className="p-1 text-slate-600 hover:text-white disabled:opacity-20 disabled:hover:text-slate-600 transition-colors">
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => startEditItem(item)} className="p-1 text-slate-600 hover:text-amber-400 transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => deleteItem(item.id)} className="p-1 text-slate-600 hover:text-red-400 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add item row */}
                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      value={newItemText[def.kind] || ''}
                      onChange={e => setNewItemText(prev => ({ ...prev, [def.kind]: e.target.value }))}
                      onKeyDown={e => { if (e.key === 'Enter') addItem(def.kind); }}
                      placeholder="Add an item…"
                      className="bg-slate-900 border-slate-700 text-white h-9 text-sm"
                    />
                    <Button
                      onClick={() => addItem(def.kind)}
                      disabled={!(newItemText[def.kind] || '').trim()}
                      className="bg-amber-600 hover:bg-amber-700 text-white h-9 px-3 disabled:opacity-40"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
