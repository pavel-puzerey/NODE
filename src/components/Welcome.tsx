import React, { useMemo, useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { StatCard } from './ui/StatCard';
import { useNotebook } from '../hooks/useNotebook';
import { useAmmoSettings } from '../hooks/useAmmoSettings';

interface NavGroup { label: string; items: { id: string; label: string; icon: React.ElementType }[] }

interface WelcomeProps {
  setActiveTab: (tab: string) => void;
  navGroups: NavGroup[];
  onTour: () => void;
  rifles: unknown[];
  loads: unknown[];
  sessions: { sessionDate?: string }[];
  matches: { name: string; date: string }[];
  ammo?: { startingQuantity?: number; transactions?: { type: 'in' | 'out'; quantity: number }[] }[];
}

const STEPS: { title: string; text: string; tab: string; action: string }[] = [
  { title: 'Add your rifles', text: 'Enter each rifle and its barrels. Round counts per barrel are tracked for you.', tab: 'rifles', action: 'Open Rifles' },
  { title: 'Add your optics and gear', text: 'Record scopes, accessories and reloading equipment so everything is in one place.', tab: 'glass', action: 'Open Optics' },
  { title: 'Build your load recipes', text: 'Save your handloads and test results, then compare them later in Load Analysis.', tab: 'loads', action: 'Open Load Recipes' },
  { title: 'Track your ammo', text: 'Add ammo batches and log transactions. Rounds fired are tied to the rifle and barrel you pick.', tab: 'ammo', action: 'Open Ammo Inventory' },
  { title: 'Log range sessions', text: 'Record groups, velocities and conditions after each trip to the range.', tab: 'range', action: 'Open Range Session' },
  { title: 'Practice and plan', text: 'Use the Drill Center for training ideas and a par timer, and the Notebook for notes, action items and your training schedule.', tab: 'drills', action: 'Open Drill Center' },
];

function formatDate(d?: string) {
  if (!d) return '';
  const [y, m, day] = d.slice(0, 10).split('-').map(Number);
  if (!y) return d;
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function todayKey() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}

export function Welcome({ setActiveTab, navGroups, onTour, rifles, loads, sessions, matches, ammo = [] }: WelcomeProps) {
  const { items, loading: nbLoading, loadError } = useNotebook();
  const { onHandOffset, loaded: ammoLoaded } = useAmmoSettings();

  // Same calculation as the Total On Hand figure in Ammo Inventory (items plus pre-log stock).
  const totalAmmo = useMemo(
    () => ammo.reduce((sum, a) => {
      const delta = (a.transactions ?? []).reduce((d, t) => d + (t.type === 'in' ? t.quantity : -t.quantity), 0);
      return sum + Math.max(0, (a.startingQuantity ?? 0) + delta);
    }, 0) + onHandOffset,
    [ammo, onHandOffset]
  );

  const nextMatch = useMemo(() => {
    const t = todayKey();
    return [...matches].filter(m => (m.date ?? '').slice(0, 10) >= t).sort((a, b) => a.date.localeCompare(b.date))[0];
  }, [matches]);

  const lastSession = useMemo(
    () => [...sessions].map(s => s.sessionDate ?? '').filter(Boolean).sort().pop(),
    [sessions]
  );
  // One range session = one date, however many groups or entries were logged that day.
  const sessionDays = useMemo(
    () => new Set(sessions.map(s => (s.sessionDate ?? '').slice(0, 10)).filter(Boolean)).size,
    [sessions]
  );

  const openActions = items.filter(i => i.kind === 'action' && !i.done).length;

  const setupDone = rifles.length > 0 && loads.length > 0;
  const [showSetup, setShowSetup] = useState(!setupDone);

  return (
    <div className="space-y-8">
      {/* What is NODE */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-white">Welcome to NODE</h1>
          <button onClick={onTour}
            className="flex-shrink-0 text-[10px] font-bold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 px-3 py-1.5 rounded tracking-widest uppercase transition-all">
            Tour
          </button>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          NODE (Notes on Data &amp; Equipment) is a suite of equipment and data tracking tools for precision rifle shooters. It keeps your rifles, optics, ammo, load recipes, range sessions, DOPE, drills and notes together, and it saves your data to your account so it is there on every device.
        </p>
      </section>

      {/* At a glance */}
      <section className="space-y-3">
        <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-amber-600/70">At a glance</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <StatCard label="Rifles" value={rifles.length} onClick={() => setActiveTab('rifles')} />
          <StatCard label="Load recipes" value={loads.length} onClick={() => setActiveTab('loads')} />
          <StatCard label="Range sessions" value={sessionDays} detail={lastSession ? `Last: ${formatDate(lastSession)}` : 'None logged yet'} onClick={() => setActiveTab('range')} />
          <StatCard compact label="Next match" value={nextMatch ? formatDate(nextMatch.date) : '—'} detail={nextMatch ? nextMatch.name : 'Nothing scheduled'} onClick={() => setActiveTab('calendar')} />
          <StatCard label="Open action items" value={nbLoading || loadError ? '—' : openActions} detail={loadError ? 'Notebook unavailable' : undefined} onClick={() => setActiveTab('notebook')} />
          <StatCard label="Ammo on hand" value={ammoLoaded ? totalAmmo.toLocaleString() : '—'} detail="rounds in stock" onClick={() => setActiveTab('ammo')} />
        </div>
      </section>

      {/* Getting started */}
      <section className="space-y-3">
        <button onClick={() => setShowSetup(s => !s)} className="w-full flex items-center justify-between text-left">
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-amber-600/70">Getting started</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${showSetup ? 'rotate-180' : ''}`} />
        </button>
        {showSetup && (
          <>
            <ol className="space-y-2">
              {STEPS.map((s, i) => (
                <li key={s.tab} className="flex items-start gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                  <span className="mt-0.5 w-6 h-6 flex-shrink-0 rounded-full bg-amber-500/15 text-amber-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white">{s.title}</p>
                    <p className="text-xs text-slate-400 leading-snug mt-0.5">{s.text}</p>
                  </div>
                  <button onClick={() => setActiveTab(s.tab)} className="flex items-center gap-0.5 text-xs text-amber-400 hover:text-amber-300 whitespace-nowrap mt-0.5">
                    {s.action}<ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ol>
            <p className="text-xs text-slate-500">
              Open the menu (top left) at any time to move between sections. Select NODE or Home to return to this page.
              <button onClick={onTour} className="ml-1 text-amber-400 hover:text-amber-300 underline">Take the tour</button>
            </p>
          </>
        )}
      </section>

      {/* Jump to */}
      <section className="space-y-5">
        <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-amber-600/70">Jump to</p>
        {navGroups.filter(g => g.label !== 'System').map(group => (
          <div key={group.label}>
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-500 mb-2">{group.label}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {group.items.map(item => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-amber-500/20 text-left transition-all group">
                    <Icon className="h-4 w-4 text-slate-600 group-hover:text-amber-500 flex-shrink-0 transition-colors" />
                    <span className="text-[12px] font-medium text-slate-400 group-hover:text-slate-200 transition-colors leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
