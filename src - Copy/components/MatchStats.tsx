import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, ScatterChart, Scatter, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from 'recharts';
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, Trophy, MapPin, Save, X, BarChart3, Upload } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Modal } from './ui/Modal';
import { PageHeader } from './ui/PageHeader';
import { StatCard } from './ui/StatCard';
import { EmptyState, LoadingList } from './ui/EmptyState';
import { useToast } from './ui/toast';
import { generateId } from '../utils/id';
import { extractPdfText } from '../utils/pdfText';
import { useMatchStats } from '../hooks/useMatchStats';
import {
  MatchRow, MatchStatRecord, StageResult, STAGE_TYPES,
  buildRows, normalizeStageType, seasonsOf, summarize, byStageType, bestWorst, hitsHistogram, timeStats, topFinishes, bySeason, parseImpactReport, guessStageType, hitsDistribution,
  fmtPct, fmtNum, fmtTime,
} from '../utils/matchStats';

const MEDIAN = '#a855f7';
const CHART = { axis: '#94a3b8', grid: '#334155', amber: '#d97706', blue: '#3b82f6', green: '#22c55e', red: '#ef4444' };
const TOOLTIP_STYLE = { backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' };
const IN = 'bg-slate-950 border-slate-700 text-white h-9';
const SEL = 'w-full h-9 rounded-md border border-slate-700 bg-slate-950 text-white text-sm px-2 focus:outline-none focus:border-amber-600';

interface Props {
  matches: any[];
  setMatches: (m: any[] | ((prev: any[]) => any[])) => void;
  rifles: any[];
}

const shortDate = (d: string) => (d ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '');
const longDate = (d: string) => (d ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '');
const rifleLabel = (r: any) => `${r.caliber ?? ''} ${r.action ?? ''}`.trim() || 'Rifle';
const ordinal = (n: number) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

function Section({ title, subtitle, right, children, open, onToggle }: {
  title: string; subtitle?: string; right?: React.ReactNode; children: React.ReactNode;
  open?: boolean; onToggle?: () => void;     // give both to make the card collapsible
}) {
  const collapsible = !!onToggle;
  const expanded = !collapsible || !!open;
  const heading = (
    <>
      <div className="min-w-0 text-left">
        <h3 className="text-sm font-semibold text-white leading-tight">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5 leading-snug">{subtitle}</p>}
      </div>
      {collapsible && (expanded ? <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />)}
    </>
  );
  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className={`flex items-start justify-between gap-3 flex-wrap ${expanded ? 'mb-3' : ''}`}>
        {collapsible
          ? <button type="button" onClick={onToggle} aria-expanded={expanded} className="flex flex-1 items-start justify-between gap-3 min-w-0">{heading}</button>
          : heading}
        {right && <div className="flex items-center gap-2 flex-wrap">{right}</div>}
      </div>
      {expanded && children}
    </section>
  );
}

function Toggle<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1">
      {options.map(([v, label]) => (
        <button key={v} onClick={() => onChange(v)}
          className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-700 text-slate-400 hover:text-white transition-colors"
          style={value === v ? { backgroundColor: '#f59e0b', color: '#0a0a0a', borderColor: '#f59e0b' } : {}}>
          {label}
        </button>
      ))}
    </div>
  );
}

/** One column per stage, one square per target: orange = hit, beige = miss, outlined = not fired. */
function StageWaffle({ stages }: { stages: StageResult[] }) {
  const n = stages.length;
  const maxT = Math.max(...stages.map(s => s.targets), 1);
  const anyNotFired = stages.some(s => (s.noShots || 0) > 0);
  const gap = 3;
  return (
    <div>
      <div role="img" aria-label={`Stage results: ${stages.map(s => `${s.name} ${s.hits} of ${s.targets}`).join(', ')}`}
        className="grid items-end" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap, maxWidth: n * 30 }}>
        {stages.map((s, i) => {
          const fired = s.targets - (s.noShots || 0);
          return (
            <div key={s.id} className="flex flex-col-reverse" style={{ gap }}
              title={`${s.name}: ${s.hits}/${s.targets} hits${s.noShots ? `, ${s.noShots} not fired` : ''}`}>
              {Array.from({ length: Math.min(s.targets, maxT) }, (_, k) => {
                const state = k < s.hits ? 'hit' : k < fired ? 'miss' : 'skip';
                return <span key={k} className="block w-full aspect-square rounded-[2px]"
                  style={state === 'hit' ? { backgroundColor: '#e4572e' }
                    : state === 'miss' ? { backgroundColor: 'rgba(148,163,184,0.45)' }
                    : { border: '1px solid rgba(148,163,184,0.55)' }} />;
              })}
              {n <= 24 && <span className="text-[9px] text-slate-500 text-center leading-none mt-1 order-first">{i + 1}</span>}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-500 mt-2">Each column is a stage. Orange squares are hits, gray squares are misses.{anyNotFired ? ' Outlined squares were not fired.' : ''}</p>
    </div>
  );
}

const Empty = ({ text }: { text: string }) => <p className="text-xs text-slate-500 py-8 text-center">{text}</p>;

// ─────────────────────────────────────────────────────────────────────────────
export function MatchStats({ matches, setMatches, rifles }: Props) {
  const toast = useToast();
  const { records, loading, loadError, saveRecord, deleteRecord } = useMatchStats();

  const [season, setSeason] = useState<string | null>(null);     // null = latest season that has data
  const [rifleId, setRifleId] = useState('all');
  const [logOpen, setLogOpen] = useState<boolean>(() => { try { return localStorage.getItem('node-matchlog-open') !== '0'; } catch { return true; } });
  const toggleLog = () => setLogOpen(o => { const n = !o; try { localStorage.setItem('node-matchlog-open', n ? '1' : '0'); } catch { /* storage unavailable */ } return n; });
  const [topMode, setTopMode] = useState<'place' | 'pct'>('place');
  const [topN, setTopN] = useState('10');
  const [metric, setMetric] = useState<'hitPct' | 'finishPct'>('hitPct');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [formFor, setFormFor] = useState<string | null | undefined>(undefined); // undefined = closed, null = new, string = match id

  const allRows = useMemo(() => buildRows(matches, records), [matches, records]);
  const seasonList = useMemo(() => seasonsOf(allRows), [allRows]);
  const latestWithData = bySeason(allRows)[0]?.season ?? String(new Date().getFullYear());
  const activeSeason = season ?? latestWithData;

  const scoped = useMemo(() => allRows.filter(r => (rifleId === 'all' || r.rifleId === rifleId)), [allRows, rifleId]);
  const rows = useMemo(() => scoped.filter(r => activeSeason === 'all' || r.season === activeSeason), [scoped, activeSeason]);

  const sum = useMemo(() => summarize(rows), [rows]);
  const types = useMemo(() => byStageType(rows), [rows]);
  const bw = useMemo(() => bestWorst(types), [types]);
  const hist = useMemo(() => hitsHistogram(rows), [rows]);
  const times = useMemo(() => timeStats(rows), [rows]);
  const dist = useMemo(() => hitsDistribution(rows), [rows]);
  const seasons = useMemo(() => bySeason(scoped), [scoped]);

  const allStages = rows.flatMap(r => r.stages);
  // X for the two hit-count boxes: the most common number of hits on a stage
  const modeHits = hist.length ? hist.reduce((b, h) => (h.stages > b.stages ? h : b), hist[0]).hits : 0;
  const exactX = allStages.filter(s => s.hits === modeHits).length;
  const atLeastX = allStages.filter(s => s.hits >= modeHits).length;
  const uncategorized = allStages.filter(s => !(s.type || '').trim()).length;

  const n = Math.max(1, Math.floor(Number(topN) || 1));
  const top = useMemo(() => topFinishes(rows, topMode, n), [rows, topMode, n]);
  const placedCount = rows.filter(r => (topMode === 'place' ? r.placing !== null : r.topPct !== null)).length;

  const trend = rows.filter(r => r[metric] !== null).map(r => ({ label: shortDate(r.date), name: r.name, value: Number((r[metric] as number).toFixed(1)) }));
  const dayLabel = (d: string) => (activeSeason === 'all' ? `${shortDate(d)} '${d.slice(2, 4)}` : shortDate(d));
  const trips = rows.filter(r => r.miles).map(r => ({ label: dayLabel(r.date), name: r.name, miles: r.miles as number }));
  const scatter = allStages.filter(s => s.timeSec && s.targets > 0).map(s => ({ time: s.timeSec as number, pct: Number(((s.hits / s.targets) * 100).toFixed(0)), name: s.name, type: s.type }));
  const typeTime = types.filter(t => t.avgTime !== null).map(t => ({ type: t.type, avg: Number((t.avgTime as number).toFixed(1)), stages: t.stages })).sort((a, b) => b.avg - a.avg);

  const onDelete = async (r: MatchRow) => {
    if (!r.record) return;
    if (!confirm('Delete the stage results for this match? The match stays on your calendar.')) return;
    const res = await deleteRecord(r.record.id);
    if (!res.ok) toast(`Could not delete: ${res.error}`, 'error'); else toast('Results deleted');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Match Statistics"
        subtitle="Season results from your matches: hits, stage types, finishes, times and travel."
        actions={
          <button onClick={() => setFormFor(null)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors">
            <Plus className="w-3.5 h-3.5" />Log Match Results
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Season</span>
          <select value={activeSeason} onChange={e => setSeason(e.target.value)} className={SEL + ' !w-auto min-w-[110px]'} aria-label="Season">
            {seasonList.map(s => <option key={s} value={s}>{s}</option>)}
            <option value="all">All seasons</option>
          </select>
        </div>
        {rifles.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Rifle</span>
            <select value={rifleId} onChange={e => setRifleId(e.target.value)} className={SEL + ' !w-auto min-w-[160px]'} aria-label="Rifle">
              <option value="all">All rifles</option>
              {rifles.map(r => <option key={r.id} value={r.id}>{rifleLabel(r)}</option>)}
            </select>
          </div>
        )}
      </div>

      {loadError && <p className="text-xs text-red-400">Could not load stage results ({loadError}). Run <span className="font-mono">match_stats.sql</span> in Supabase if you have not yet.</p>}
      {loading ? <LoadingList rows={3} /> : rows.length === 0 ? (
        <EmptyState icon={BarChart3} title={`No match results for ${activeSeason === 'all' ? 'any season' : activeSeason}`}
          text="Log a match with its stage scores, or add impacts and rounds to a match in the Match Calendar. Statistics appear here automatically."
          action={<Button onClick={() => setFormFor(null)} className="bg-amber-600 hover:bg-amber-700 text-white"><Plus className="w-4 h-4 mr-2" />Log Match Results</Button>} />
      ) : (
        <>
          {/* Season overview tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Matches" value={sum.matches} detail={`${sum.stages} stages logged`} />
            <StatCard label="Impacts" value={fmtNum(sum.hits)} detail={`of ${fmtNum(sum.targets)} targets`} />
            <StatCard label="Misses" value={fmtNum(sum.misses)} detail={sum.noShots ? `plus ${fmtNum(sum.noShots)} not fired` : sum.shotsFired ? `${fmtPct((sum.misses / sum.shotsFired) * 100)} of shots fired` : undefined} />
            <StatCard label="Hit rate" value={fmtPct(sum.hitPct)} detail={sum.avgGap !== null ? `${Math.abs(sum.avgGap).toFixed(1)} pts ${sum.avgGap < 0 ? 'behind' : 'ahead of'} winners` : sum.cleanStages ? `${sum.cleanStages} cleaned stage${sum.cleanStages === 1 ? '' : 's'}` : undefined} />
            <StatCard label="Best finish" value={sum.bestFinish ? ordinal(sum.bestFinish) : '—'} detail={sum.avgFinishPct !== null ? `Avg finish percentile ${sum.avgFinishPct.toFixed(0)}` : undefined} />
            <StatCard label="Miles traveled" value={sum.miles ? fmtNum(sum.miles) : '—'} detail={sum.milesMatches ? `${fmtNum(sum.miles / sum.milesMatches)} avg per match` : undefined} />
            <StatCard label="Avg stage time" value={times ? fmtTime(times.avg) : '—'} detail={times ? `${times.count} timed stages` : undefined} />
            <StatCard label="Entry fees" value={sum.fees ? `$${fmtNum(sum.fees)}` : '—'} detail={sum.fees && sum.matches ? `$${fmtNum(sum.fees / sum.matches)} per match` : undefined} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Impacts vs misses */}
            <Section title="Impacts vs. misses" subtitle="All targets in the selected scope. Not fired = shots you did not take.">
              {sum.targets === 0 ? <Empty text="No targets recorded." /> : (
                <div className="flex items-center gap-4">
                  <div className="relative w-44 h-44 flex-shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={[{ name: 'Impacts', v: sum.hits }, { name: 'Misses', v: sum.misses }, { name: 'Not fired', v: sum.noShots }]} dataKey="v" innerRadius={52} outerRadius={78} stroke="none" startAngle={90} endAngle={-270}>
                          <Cell fill={CHART.green} /><Cell fill={CHART.red} /><Cell fill={CHART.axis} />
                        </Pie>
                        <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#f8fafc' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xl font-mono font-bold text-amber-400">{fmtPct(sum.hitPct, 0)}</span>
                      <span className="text-[10px] uppercase tracking-widest text-slate-500">of targets</span>
                    </div>
                  </div>
                  <dl className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-2 text-xs">
                    {([
                      ['Impacts', sum.hits, CHART.green],
                      ['Misses', sum.misses, CHART.red],
                      ...(sum.noShots > 0 ? [['Not fired', sum.noShots, CHART.axis]] : []),
                      ['Cleaned stages', sum.cleanStages, '#64748b'],
                    ] as [string, number, string][]).map(([label, value, color]) => (
                      <React.Fragment key={label}>
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                        <dt className="text-slate-400 whitespace-nowrap">{label}</dt>
                        <dd className="font-mono text-white text-right tabular-nums">{fmtNum(value)}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                </div>
              )}
            </Section>

            {/* Best / worst stage types */}
            <Section title="Stage types: best and worst" subtitle={types.length ? `Hit rate by stage type${bw.minStages === 2 ? ' (best and worst use types with 2+ stages)' : ''}.` : undefined}>
              <p className="text-xs text-slate-400 mb-3 leading-snug"><span className="font-semibold text-slate-300">Note:</span> a stage is only included in this plot once it has a stage type. Edit the match and set a type for each stage.{uncategorized > 0 ? ` ${uncategorized} stage${uncategorized === 1 ? ' is' : 's are'} uncategorized in this selection.` : ''}</p>
              {types.length === 0 ? <Empty text="No categorized stages yet." /> : (
                <>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="rounded-md border border-slate-800 bg-slate-950 px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Best</p>
                      <p className="text-sm font-semibold text-white truncate">{bw.best?.type ?? '—'}</p>
                      <p className="text-xs font-mono" style={{ color: CHART.green }}>{bw.best ? `${fmtPct(bw.best.hitPct)} · ${bw.best.stages} stages` : ''}</p>
                    </div>
                    <div className="rounded-md border border-slate-800 bg-slate-950 px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Worst</p>
                      <p className="text-sm font-semibold text-white truncate">{bw.worst?.type ?? '—'}</p>
                      <p className="text-xs font-mono" style={{ color: CHART.red }}>{bw.worst ? `${fmtPct(bw.worst.hitPct)} · ${bw.worst.stages} stages` : ''}</p>
                    </div>
                  </div>
                  <div style={{ height: Math.max(150, types.length * 30 + 20) }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={types.map(t => ({ ...t, pct: Number(t.hitPct.toFixed(1)) }))} layout="vertical" margin={{ left: 8, right: 24, top: 0, bottom: 0 }}>
                        <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} unit="%" />
                        <YAxis type="category" dataKey="type" width={120} tick={{ fill: CHART.axis, fontSize: 12.5 }} stroke={CHART.grid} />
                        <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#f8fafc' }} labelStyle={{ color: CHART.axis }}
                          formatter={(v: any, _n: any, p: any) => [`${v}% (${p.payload.hits}/${p.payload.targets} on ${p.payload.stages} stage${p.payload.stages === 1 ? '' : 's'})`, 'Hit rate']} />
                        <Bar dataKey="pct" radius={[0, 3, 3, 0]}>
                          {types.map(t => <Cell key={t.type} fill={t === bw.best ? CHART.green : t === bw.worst ? CHART.red : CHART.amber} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </Section>
          </div>

          {/* Stages by number of hits */}
          <Section title="Stages by number of hits" subtitle="How many stages ended with each number of hits."
            right={dist && (
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: CHART.blue }} />Mean <span className="font-mono text-white">{dist.mean.toFixed(1)}</span></span>
                <span className="flex items-center gap-1.5"><span className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: MEDIAN }} />Median <span className="font-mono text-white">{Number.isInteger(dist.median) ? dist.median : dist.median.toFixed(1)}</span></span>
              </div>
            )}>
            {hist.length === 0 ? <Empty text="Log stage scores to see this chart." /> : (
              <div className="grid gap-4 md:grid-cols-[1fr_220px] items-center">
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hist} margin={{ left: 4, right: 8, top: 8, bottom: 18 }}>
                      <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="hits" tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} label={{ value: 'Hits on stage', position: 'insideBottom', offset: -2, fill: CHART.axis, fontSize: 11 }} />
                      <YAxis allowDecimals={false} width={44} tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} label={{ value: 'Number of stages', angle: -90, position: 'insideLeft', offset: 4, style: { textAnchor: 'middle' }, fill: CHART.axis, fontSize: 11 }} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#f8fafc' }} labelStyle={{ color: CHART.axis }} labelFormatter={(l: any) => `${l} hits`} formatter={(v: any) => [v, 'Stages']} />
                      <Bar dataKey="stages" fill={CHART.amber} radius={[3, 3, 0, 0]} />
                      {/* hidden numeric axis lined up with the bar positions so the lines can sit between categories */}
                      <XAxis xAxisId="n" type="number" hide domain={[-0.5, hist.length - 0.5]} />
                      {dist && <ReferenceLine xAxisId="n" x={dist.mean} stroke={CHART.blue} strokeWidth={2} strokeDasharray="5 4" />}
                      {dist && <ReferenceLine xAxisId="n" x={dist.median} stroke={MEDIAN} strokeWidth={2} strokeDasharray="2 3" />}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                  <StatCard compact label={`Stages with exactly ${modeHits} hits`} value={exactX} detail={allStages.length ? `${((exactX / allStages.length) * 100).toFixed(0)}% of ${allStages.length} stages` : undefined} />
                  <StatCard compact label={`Stages with ${modeHits} or more hits`} value={atLeastX} detail={allStages.length ? `${((atLeastX / allStages.length) * 100).toFixed(0)}% of stages` : undefined} />
                  <StatCard compact label="Cleaned stages" value={sum.cleanStages}
                    detail={sum.stages ? `${((sum.cleanStages / sum.stages) * 100).toFixed(0)}% of ${sum.stages} stages. Every target hit.` : undefined} />
                </div>
              </div>
            )}
          </Section>

          {/* Performance across matches */}
          <Section title="Performance across matches" subtitle="Each point is one match, in date order."
            right={<Toggle value={metric} onChange={setMetric} options={[['hitPct', 'Hit rate'], ['finishPct', 'Finish percentile']]} />}>
            {trend.length === 0 ? <Empty text={metric === 'hitPct' ? 'No matches with scores yet.' : 'Add placing and number of competitors to see finish percentile.'} /> : (
              <div style={{ height: 230 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ left: -10, right: 16, top: 8, bottom: 0 }}>
                    <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} />
                    <YAxis domain={[0, 100]} tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} unit="%" />
                    <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#f8fafc' }} labelStyle={{ color: CHART.axis }}
                      labelFormatter={(_l: any, p: any) => p?.[0]?.payload?.name ?? ''} formatter={(v: any) => [`${v}%`, metric === 'hitPct' ? 'Hit rate' : 'Finish percentile']} />
                    {metric === 'hitPct' && sum.hitPct !== null && <ReferenceLine y={Number(sum.hitPct.toFixed(1))} stroke={CHART.blue} strokeDasharray="4 3" />}
                    <Line type="monotone" dataKey="value" stroke={CHART.amber} strokeWidth={2} dot={{ r: 4, fill: CHART.amber, stroke: CHART.amber }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            <p className="text-[11px] text-slate-500 mt-1">{metric === 'hitPct' ? 'Dashed line: average for the selection.' : '100 means you won the match; 0 means last place.'}</p>
          </Section>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Top N finishes */}
            <Section title="Top finishes" subtitle="Matches where you placed in the top N."
              right={
                <>
                  <Toggle value={topMode} onChange={setTopMode} options={[['place', 'Places'], ['pct', 'Percent']]} />
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400">Top</span>
                    <Input type="number" min={1} value={topN} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTopN(e.target.value)} className={IN + ' !w-16'} aria-label="Top N" />
                    {topMode === 'pct' && <span className="text-xs text-slate-400">%</span>}
                  </div>
                </>
              }>
              {placedCount === 0 ? <Empty text="Add your placing and the number of competitors to a match." /> : (
                <>
                  <p className="text-sm text-slate-300 mb-2">
                    <span className="text-2xl font-mono font-bold text-amber-400 mr-2">{top.length}</span>
                    of {placedCount} matches finished in the top {n}{topMode === 'pct' ? '%' : ''}
                    <span className="text-slate-500"> ({((top.length / placedCount) * 100).toFixed(0)}%)</span>
                  </p>
                  {top.length > 0 && (
                    <ul className="divide-y divide-slate-800 text-sm">
                      {top.map(r => (
                        <li key={r.id} className="flex items-center justify-between gap-3 py-1.5">
                          <span className="min-w-0 truncate text-white"><Trophy className="w-3 h-3 inline mr-1.5 text-amber-400" />{r.name}</span>
                          <span className="flex-shrink-0 text-xs font-mono text-slate-400">{shortDate(r.date)} · {ordinal(r.placing!)}{r.competitors ? ` of ${r.competitors}` : ''}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </Section>

            {/* Miles traveled */}
            <Section title="Miles traveled to matches" subtitle="Round-trip miles you logged for each match.">
              {trips.length === 0 ? <Empty text="Add round-trip miles to a match to see travel." /> : (
                <>
                  <div className="grid grid-cols-4 gap-2 mb-1 text-center">
                    <div><p className="text-lg font-mono font-bold text-amber-400">{fmtNum(sum.miles)}</p><p className="text-[10px] uppercase tracking-widest text-slate-500">Total</p></div>
                    <div><p className="text-lg font-mono font-bold text-amber-400">{fmtNum(sum.miles / sum.milesMatches)}</p><p className="text-[10px] uppercase tracking-widest text-slate-500">Average</p></div>
                    <div><p className="text-lg font-mono font-bold text-amber-400">{fmtNum(sum.longestTrip ?? 0)}</p><p className="text-[10px] uppercase tracking-widest text-slate-500">Longest</p></div>
                    <div><p className="text-lg font-mono font-bold text-amber-400">{sum.hits > 0 ? (sum.miles / sum.hits).toFixed(1) : '—'}</p><p className="text-[10px] uppercase tracking-widest text-slate-500">Miles / impact</p></div>
                  </div>
                  <p className="text-[11px] text-slate-500 mb-3 text-center">Miles per impact = total miles ÷ total impacts (misses and shots not fired are not counted).</p>
                  <div style={{ height: trips.length > 4 ? 235 : 195 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trips} margin={{ left: 4, right: 8, top: 4, bottom: 4 }}>
                        <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="label" interval={0} height={trips.length > 4 ? 58 : 30} stroke={CHART.grid}
                          tick={{ fill: CHART.axis, fontSize: 11, ...(trips.length > 4 ? { angle: -45, textAnchor: 'end' } : {}) }} />
                        <YAxis width={52} tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} label={{ value: 'Miles (mi)', angle: -90, position: 'insideLeft', offset: 4, style: { textAnchor: 'middle' }, fill: CHART.axis, fontSize: 11 }} />
                        <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#f8fafc' }} labelStyle={{ color: CHART.axis }} labelFormatter={(_l: any, p: any) => p?.[0]?.payload?.name ?? ''} formatter={(v: any) => [`${fmtNum(Number(v))} mi`, 'Round trip']} />
                        <Bar dataKey="miles" fill={CHART.blue} radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </Section>
          </div>

          {/* Stage time statistics */}
          <Section title="Stage time statistics" subtitle="Based on stages where you logged a time.">
            {!times ? <Empty text="Add a time (seconds) to your stages to see time statistics." /> : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <StatCard compact label="Average" value={fmtTime(times.avg)} />
                  <StatCard compact label="Median" value={fmtTime(times.median)} />
                  <StatCard compact label="Fastest" value={fmtTime(times.fastest)} />
                  <StatCard compact label="Slowest" value={fmtTime(times.slowest)} />
                  <StatCard compact label="Total on stage" value={fmtTime(times.total)} />
                  <StatCard compact label="Time limit used" value={times.avgUsedPct !== null ? `${times.avgUsedPct.toFixed(0)}%` : '—'} detail={times.avgUsedPct === null ? 'Add stage limits' : 'Average per stage'} />
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Average time by stage type (seconds, categorized stages only)</p>
                    <div style={{ height: Math.max(150, typeTime.length * 30 + 20) }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={typeTime} layout="vertical" margin={{ left: 8, right: 24, top: 0, bottom: 0 }}>
                          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" horizontal={false} />
                          <XAxis type="number" tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} />
                          <YAxis type="category" dataKey="type" width={120} tick={{ fill: CHART.axis, fontSize: 12.5 }} stroke={CHART.grid} />
                          <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#f8fafc' }} labelStyle={{ color: CHART.axis }} formatter={(v: any, _n: any, p: any) => [`${v}s over ${p.payload.stages} stage${p.payload.stages === 1 ? '' : 's'}`, 'Average']} />
                          <Bar dataKey="avg" fill={CHART.amber} radius={[0, 3, 3, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Time used vs. hit rate, one dot per stage</p>
                    <div style={{ height: Math.max(150, typeTime.length * 30 + 20) }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ left: -10, right: 16, top: 8, bottom: 8 }}>
                          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" />
                          <XAxis type="number" dataKey="time" name="Time" unit="s" tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} />
                          <YAxis type="number" dataKey="pct" name="Hit rate" unit="%" domain={[0, 100]} tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} />
                          <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#f8fafc' }} labelStyle={{ color: CHART.axis }} />
                          <Scatter data={scatter} fill={CHART.blue} />
                        </ScatterChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Section>

          {/* Season overview */}
          <Section title="Season overview" subtitle="Every season side by side. Select a row to view that season.">
            {seasons.length === 0 ? <Empty text="No seasons yet." /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[560px]">
                  <thead>
                    <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-slate-500">
                      <th className="py-1.5 pr-3">Season</th><th className="pr-3">Matches</th><th className="pr-3">Stages</th><th className="pr-3">Impacts</th>
                      <th className="pr-3">Hit rate</th><th className="pr-3">Best finish</th><th className="pr-3">Avg percentile</th><th>Miles</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {seasons.map(s => (
                      <tr key={s.season} onClick={() => setSeason(s.season)}
                        className={`border-t border-slate-800 cursor-pointer hover:bg-slate-800/60 ${s.season === activeSeason ? 'text-amber-400' : 'text-slate-300'}`}>
                        <td className="py-1.5 pr-3 font-bold">{s.season}</td><td className="pr-3">{s.matches}</td><td className="pr-3">{s.stages}</td>
                        <td className="pr-3">{fmtNum(s.hits)}/{fmtNum(s.targets)}</td><td className="pr-3">{fmtPct(s.hitPct)}</td>
                        <td className="pr-3">{s.bestFinish ? ordinal(s.bestFinish) : '—'}</td><td className="pr-3">{s.avgFinishPct !== null ? s.avgFinishPct.toFixed(0) : '—'}</td>
                        <td>{s.miles ? fmtNum(s.miles) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

          {/* Match log */}
          <Section title="Match log" subtitle={`${rows.length} match${rows.length === 1 ? '' : 'es'} in this selection.`} open={logOpen} onToggle={toggleLog}>
            <div className="space-y-2">
              {[...rows].reverse().map(r => {
                const open = expanded === r.id;
                return (
                  <div key={r.id} className="rounded-md border border-slate-800 bg-slate-950">
                    <div className="flex items-center gap-3 p-3">
                      <button onClick={() => setExpanded(open ? null : r.id)} className="flex-1 min-w-0 text-left" aria-expanded={open}>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-white truncate">{r.name}</span>
                          {r.division && <span className="text-[10px] font-semibold text-amber-500/80">{r.division}</span>}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                          <span>{longDate(r.date)}</span>
                          {r.location && <span><MapPin className="w-2.5 h-2.5 inline mr-0.5" />{r.location}</span>}
                          <span>{r.hits}/{r.targets} hits{r.hitPct !== null ? ` · ${r.hitPct.toFixed(1)}%` : ''}</span>
                          {r.placing && <span>{ordinal(r.placing)}{r.competitors ? ` of ${r.competitors}` : ''}</span>}
                          {r.gapToWinner !== null && <span>{Math.abs(r.gapToWinner).toFixed(1)} pts {r.gapToWinner < 0 ? 'behind' : 'ahead of'} winner</span>}
                          {r.miles ? <span>{fmtNum(r.miles)} mi</span> : null}
                          {!r.hasStages && <span className="text-slate-600">no stage detail</span>}
                        </div>
                      </button>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button size="icon" variant="ghost" onClick={() => setFormFor(r.id)} className="text-slate-400 hover:text-white hover:bg-slate-700 h-8 w-8" aria-label="Edit results"><Pencil className="h-4 w-4" /></Button>
                        {r.record && <Button size="icon" variant="ghost" onClick={() => onDelete(r)} className="text-slate-400 hover:text-red-400 hover:bg-slate-700 h-8 w-8" aria-label="Delete results"><Trash2 className="h-4 w-4" /></Button>}
                        <Button size="icon" variant="ghost" onClick={() => setExpanded(open ? null : r.id)} className="text-slate-400 hover:text-white hover:bg-slate-700 h-8 w-8" aria-label={open ? 'Collapse match' : 'Expand match'}>
                          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    {open && (
                      <div className="px-3 pb-3 border-t border-slate-800">
                        {r.stages.length > 0 && <div className="pt-3 pb-1"><StageWaffle stages={r.stages} /></div>}
                        {r.stages.length === 0 ? (
                          <p className="text-xs text-slate-500 pt-2">No stages logged. Use the pencil to add stage results.</p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs font-mono mt-2 min-w-[480px]">
                              <thead><tr className="text-left text-[10px] uppercase tracking-widest text-slate-500"><th className="py-1 pr-2 w-8">#</th><th>Stage</th><th>Type</th><th>Hits</th><th>Not fired</th><th>Time</th><th>Limit</th></tr></thead>
                              <tbody className="text-slate-300">
                                {r.stages.map((s, i) => (
                                  <tr key={s.id} className="border-t border-slate-800">
                                    <td className="py-1 pr-2 font-mono text-slate-500">{i + 1}</td><td className="pr-2">{s.name}</td><td className="pr-2">{s.type || '—'}</td>
                                    <td className="pr-2" style={{ color: s.hits >= s.targets && s.targets > 0 ? CHART.green : undefined }}>{s.hits}/{s.targets}</td>
                                    <td className="pr-2">{s.noShots || '—'}</td>
                                    <td className="pr-2">{fmtTime(s.timeSec)}</td><td>{fmtTime(s.limitSec)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                        {r.record?.notes && <p className="text-xs text-slate-400 mt-2">{r.record.notes}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Section>
        </>
      )}

      {formFor !== undefined && (
        <ResultForm
          matchId={formFor}
          calendar={matches}
          rows={allRows}
          rifles={rifles}
          onClose={() => setFormFor(undefined)}
          onSave={async (rec, newMatch) => {
            if (newMatch) setMatches(prev => [...prev, newMatch].sort((a: any, b: any) => a.date.localeCompare(b.date)));
            const res = await saveRecord(rec);
            if (!res.ok) { toast(`Could not save: ${res.error}`, 'error'); return false; }
            toast('Match results saved');
            setSeason(rec.matchDate ? rec.matchDate.slice(0, 4) : null);
            setFormFor(undefined);
            return true;
          }}
        />
      )}
    </div>
  );
}

// ─── Entry form ──────────────────────────────────────────────────────────────
interface StageDraft { id: string; name: string; type: string; targets: string; hits: string; noShots: string; time: string; limit: string }
const blankStage = (n: number): StageDraft => ({ id: generateId(), name: `Stage ${n}`, type: '', targets: '', hits: '', noShots: '', time: '', limit: '' });
const s2 = (v: number | null | undefined) => (v === null || v === undefined ? '' : String(v));

function ResultForm({ matchId, calendar, rows, rifles, onClose, onSave }: {
  matchId: string | null; calendar: any[]; rows: MatchRow[]; rifles: any[];
  onClose: () => void; onSave: (rec: MatchStatRecord, newMatch?: any) => Promise<boolean>;
}) {
  const toast = useToast();
  const existing = matchId ? rows.find(r => r.id === matchId) : null;
  const rec = existing?.record ?? null;

  const [pick, setPick] = useState<string>(matchId ?? '');               // '' none yet, '__new__', or a calendar id
  const [newName, setNewName] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [newLocation, setNewLocation] = useState('');
  const [newDivision, setNewDivision] = useState('');
  const [rifleId, setRifleId] = useState(rec?.rifleId ?? '');
  const [placing, setPlacing] = useState(s2(rec?.placing));
  const [competitors, setCompetitors] = useState(s2(rec?.competitors));
  const [miles, setMiles] = useState(s2(rec?.miles));
  const [fee, setFee] = useState(s2(rec?.entryFee));
  const [winnerPct, setWinnerPct] = useState(s2(rec?.winnerHitPct));
  const [notes, setNotes] = useState(rec?.notes ?? '');
  const [importOpen, setImportOpen] = useState(!matchId);
  const [importBusy, setImportBusy] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [stages, setStages] = useState<StageDraft[]>(
    rec?.stages.length
      ? rec.stages.map(s => ({ id: s.id, name: s.name, type: normalizeStageType(s.type), targets: s2(s.targets), hits: s2(s.hits), noShots: s.noShots ? String(s.noShots) : '', time: s2(s.timeSec), limit: s2(s.limitSec) }))
      : [blankStage(1)]);
  const [saving, setSaving] = useState(false);
  // stages whose type is a custom (not-in-list) value show a text box instead of the dropdown
  const [customIds, setCustomIds] = useState<Set<string>>(() => new Set(stages.filter(s => s.type && !STAGE_TYPES.includes(s.type)).map(s => s.id)));
  const setType = (id: string, v: string) => {
    if (v === '__custom__') { setCustomIds(c => new Set(c).add(id)); upd(id, { type: '' }); }
    else { setCustomIds(c => { const n = new Set(c); n.delete(id); return n; }); upd(id, { type: v }); }
  };

  const chosen = pick && pick !== '__new__' ? calendar.find(m => m.id === pick) : null;
  const loggedIds = new Set(rows.filter(r => r.record).map(r => r.id));
  const options = [...calendar].sort((a, b) => b.date.localeCompare(a.date));
  const upd = (id: string, patch: Partial<StageDraft>) => setStages(p => p.map(s => (s.id === id ? { ...s, ...patch } : s)));

  const tot = stages.reduce((a, s) => ({ t: a.t + (Number(s.targets) || 0), h: a.h + (Number(s.hits) || 0), n: a.n + (Number(s.noShots) || 0) }), { t: 0, h: 0, n: 0 });

  const onPdf = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { setImportMsg({ ok: false, text: 'Choose a PDF file.' }); return; }
    if (file.size > 15 * 1024 * 1024) { setImportMsg({ ok: false, text: 'That file is too large (15 MB limit).' }); return; }
    setImportBusy(true); setImportMsg(null);
    try {
      const text = await extractPdfText(file);
      if (text.replace(/\s+/g, '').length < 40) { setImportMsg({ ok: false, text: 'No text found in that PDF. It may be a scan or photo.' }); return; }
      runImport(text, file.name);
    } catch (e) {
      console.error('read pdf:', e);
      setImportMsg({ ok: false, text: 'Could not read that PDF.' });
    } finally { setImportBusy(false); }
  };

  const runImport = (source: string = importText, fileName?: string) => {
    const r = parseImpactReport(source);
    if (!r) { setImportMsg({ ok: false, text: `${fileName ? `${fileName} does` : 'That does'} not look like an Impact Scoring shooter report.` }); return; }
    if (!matchId) {
      const same = r.date ? calendar.find(m => m.date === r.date) : null;
      if (same) setPick(same.id);
      else { setPick('__new__'); setNewName(r.matchName); if (r.date) setNewDate(r.date); }
    }
    if (r.placing) setPlacing(String(r.placing));
    if (r.competitors) setCompetitors(String(r.competitors));
    if (r.winnerHitPct !== null) setWinnerPct(String(r.winnerHitPct));
    if (r.rifleName) {
      const key = r.rifleName.toLowerCase();
      const hit = rifles.find(x => { const act = String(x.action ?? '').toLowerCase().trim(); return act !== '' && (key.includes(act) || act.includes(key)); });
      if (hit) setRifleId(hit.id);
    }
    if (r.stages.length) setStages(r.stages.map(s => ({ id: generateId(), name: s.name, type: guessStageType(s.name), targets: String(s.targets), hits: String(s.hits), noShots: s.noShots ? String(s.noShots) : '', time: '', limit: '' })));
    const blanks = r.stages.filter(s => !guessStageType(s.name)).length;
    const text = r.warnings.length ? r.warnings[0]
      : r.missing.length ? `Filled what was found. Could not find: ${r.missing.join(', ')}.`
      : `Filled ${r.stages.length} stages.${blanks ? ` ${blanks} need a stage type.` : ''}`;
    setImportMsg({ ok: r.warnings.length === 0 && r.missing.length === 0, text });
  };

  const submit = async () => {
    if (!pick) { toast('Choose a match first.', 'error'); return; }
    if (pick === '__new__' && (!newName.trim() || !newDate)) { toast('Enter the match name and date.', 'error'); return; }
    const kept: StageResult[] = [];
    for (let i = 0; i < stages.length; i++) {
      const s = stages[i];
      if (!s.targets && !s.hits && !s.time && !s.noShots) continue;
      const targets = Number(s.targets), hits = Number(s.hits || 0), noShots = Number(s.noShots || 0);
      if (!(targets > 0)) { toast(`${s.name || `Stage ${i + 1}`}: enter the number of targets.`, 'error'); return; }
      if (hits < 0 || noShots < 0 || hits + noShots > targets) { toast(`${s.name || `Stage ${i + 1}`}: hits plus not-fired shots cannot be more than ${targets} targets.`, 'error'); return; }
      kept.push({
        id: s.id, name: s.name.trim() || `Stage ${i + 1}`, type: s.type.trim(), targets, hits, noShots,
        timeSec: Number(s.time) > 0 ? Number(s.time) : null, limitSec: Number(s.limit) > 0 ? Number(s.limit) : null,
      });
    }
    const pl = Number(placing) || null, co = Number(competitors) || null;
    if (pl && co && pl > co) { toast('Placing cannot be higher than the number of competitors.', 'error'); return; }

    let newMatch: any;
    let id = pick, name = chosen?.name ?? '', date = chosen?.date ?? '';
    if (pick === '__new__') {
      id = generateId(); name = newName.trim(); date = newDate;
      newMatch = { id, name, date, time: null, isAllDay: true, reminder: 'none', location: newLocation || undefined, division: newDivision || undefined };
    }
    setSaving(true);
    await onSave({
      id: rec?.id ?? rows.find(r => r.id === id)?.record?.id ?? generateId(), matchId: id, matchName: name, matchDate: date, rifleId,
      placing: pl, competitors: co, miles: Number(miles) > 0 ? Number(miles) : null, entryFee: Number(fee) > 0 ? Number(fee) : null,
      notes: notes.trim(), winnerHitPct: Number(winnerPct) > 0 ? Number(winnerPct) : null, stages: kept,
    }, newMatch);
    setSaving(false);
  };

  return (
    <Modal title={existing ? 'Edit Match Results' : 'Log Match Results'} subtitle="Stage scores, finish, travel and fees for one match." onClose={onClose} maxWidth="max-w-4xl"
      footer={<>
        <Button onClick={onClose} variant="outline" className="border border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white">Cancel</Button>
        <Button onClick={submit} disabled={saving} className="bg-amber-600 hover:bg-amber-700 text-white"><Save className="mr-2 h-4 w-4" />{saving ? 'Saving…' : 'Save results'}</Button>
      </>}>
      <div className="space-y-5">
        {/* Import from an Impact Scoring shooter report */}
        <div className="rounded-md border border-slate-800 bg-slate-950">
          <button type="button" onClick={() => setImportOpen(o => !o)} aria-expanded={importOpen}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left">
            <span className="text-sm font-medium text-white">Import from an Impact Scoring report</span>
            <span className="text-xs text-slate-500">{importOpen ? 'Hide' : 'Paste report text'}</span>
          </button>
          {importOpen && (
            <div className="px-3 pb-3 space-y-2">
              <p className="text-xs text-slate-500">Upload your Impact Scoring shooter report (PDF). The form below is filled in for you to review before saving.</p>
              <div className="flex items-center gap-3 flex-wrap">
                <label className={`inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors ${importBusy ? 'opacity-60 pointer-events-none' : 'cursor-pointer'}`}>
                  <Upload className="w-3.5 h-3.5" />{importBusy ? 'Reading PDF…' : 'Upload report PDF'}
                  <input type="file" accept="application/pdf,.pdf" className="hidden" aria-label="Upload shooter report PDF"
                    onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; void onPdf(f); }} />
                </label>
                <button type="button" onClick={() => setPasteOpen(o => !o)} className="text-xs text-slate-500 hover:text-white underline underline-offset-2">{pasteOpen ? 'Hide pasted text' : 'Paste text instead'}</button>
                {importMsg && !pasteOpen && <span className="text-xs" style={{ color: importMsg.ok ? CHART.green : CHART.red }}>{importMsg.text}</span>}
              </div>
              {pasteOpen && (
                <div className="space-y-2">
                  <textarea value={importText} onChange={e => setImportText(e.target.value)} rows={5} aria-label="Shooter report text"
                className="w-full rounded-md border border-slate-700 bg-slate-900 text-white text-xs font-mono p-2 focus:outline-none focus:border-amber-600" placeholder="Shooter Report&#10;Granby PRS1 QUALIFIER (Nov 14, 2026 …" />
              <div className="flex items-center gap-3 flex-wrap">
                <Button type="button" onClick={() => runImport()} disabled={!importText.trim()} className="bg-amber-600 hover:bg-amber-700 text-white h-8 text-xs">Fill form from report</Button>
                {importMsg && <span className="text-xs" style={{ color: importMsg.ok ? CHART.green : CHART.red }}>{importMsg.text}</span>}
              </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Match */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-slate-300">Match</Label>
            <select value={pick} onChange={e => setPick(e.target.value)} disabled={!!matchId} className={SEL} aria-label="Match">
              <option value="">Select a match from your calendar…</option>
              {options.map(m => <option key={m.id} value={m.id}>{longDate(m.date)} · {m.name}{loggedIds.has(m.id) ? ' (results logged)' : ''}</option>)}
              {!matchId && <option value="__new__">+ A match that is not on my calendar…</option>}
            </select>
          </div>
          {pick === '__new__' && (
            <>
              <div className="space-y-1.5"><Label className="text-slate-300">Match name</Label><Input value={newName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewName(e.target.value)} className={IN} placeholder="e.g., Club PRS Match" /></div>
              <div className="space-y-1.5"><Label className="text-slate-300">Date</Label><Input type="date" value={newDate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewDate(e.target.value)} className={IN} /></div>
              <div className="space-y-1.5"><Label className="text-slate-300">Location</Label><Input value={newLocation} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewLocation(e.target.value)} className={IN} placeholder="e.g., Ridgeline Rifle Club" /></div>
              <div className="space-y-1.5"><Label className="text-slate-300">Division</Label><Input value={newDivision} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewDivision(e.target.value)} className={IN} placeholder="e.g., Open" /></div>
              <p className="text-xs text-slate-500 md:col-span-2">This match will also be added to your Match Calendar.</p>
            </>
          )}
          {chosen && <p className="text-xs text-slate-500 md:col-span-2">{chosen.location ? `${chosen.location} · ` : ''}{chosen.division ? `${chosen.division} · ` : ''}Match details are edited in the Match Calendar.</p>}
        </div>

        <div className="grid gap-3 grid-cols-2 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label className="text-slate-300">Rifle</Label>
            <select value={rifleId} onChange={e => setRifleId(e.target.value)} className={SEL} aria-label="Rifle used">
              <option value="">Not recorded</option>
              {rifles.map(r => <option key={r.id} value={r.id}>{rifleLabel(r)}</option>)}
            </select>
          </div>
          <div className="space-y-1.5"><Label className="text-slate-300">Placing</Label><Input type="number" min={1} value={placing} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPlacing(e.target.value)} className={IN} placeholder="e.g., 4" /></div>
          <div className="space-y-1.5"><Label className="text-slate-300">Competitors</Label><Input type="number" min={1} value={competitors} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCompetitors(e.target.value)} className={IN} placeholder="e.g., 62" /></div>
          <div className="space-y-1.5"><Label className="text-slate-300">Round-trip miles</Label><Input type="number" min={0} value={miles} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMiles(e.target.value)} className={IN} placeholder="e.g., 180" /></div>
          <div className="space-y-1.5"><Label className="text-slate-300">Entry fee ($)</Label><Input type="number" min={0} step="0.01" value={fee} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFee(e.target.value)} className={IN} placeholder="e.g., 150" /></div>
          <div className="space-y-1.5"><Label className="text-slate-300">Winner hit %</Label><Input type="number" min={0} max={100} step="0.01" value={winnerPct} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWinnerPct(e.target.value)} className={IN} placeholder="e.g., 96.34" /></div>
        </div>

        {/* Stages */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4 mb-2">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-white">Stages</h4>
              <p className="text-xs text-slate-500">Targets = shots available. Hits = impacts. Not fired = shots you did not take (no-shots). Time and limit in seconds.</p>
            </div>
            <p className="text-xs font-mono text-slate-400 whitespace-nowrap shrink-0 sm:pt-0.5">{tot.h}/{tot.t}{tot.t ? ` · ${((tot.h / tot.t) * 100).toFixed(1)}%` : ''}{tot.n ? ` · ${tot.n} not fired` : ''}</p>
          </div>
                    <div className="space-y-3">
            {stages.map((s, i) => {
              const over = (parseInt(s.hits) || 0) + (parseInt(s.noShots) || 0) > (parseInt(s.targets) || 0);
              const F = 'block text-[11px] font-medium text-slate-400 mb-1';
              return (
                <div key={s.id} className="rounded-lg border border-slate-800 bg-slate-900/40 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-white">Stage {i + 1}</span>
                    <div className="flex items-center gap-3">
                      {over && <span className="text-[11px] text-red-400">Hits + not fired exceeds targets</span>}
                      <button type="button" onClick={() => setStages(p => p.filter(x => x.id !== s.id))} disabled={stages.length === 1} aria-label={`Remove stage ${i + 1}`}
                        className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-400 disabled:opacity-30 disabled:hover:text-slate-500"><X className="w-3.5 h-3.5" />Remove</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-10 gap-x-3 gap-y-2">
                    <label className="block col-span-2 sm:col-span-5"><span className={F}>Stage name</span><Input value={s.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => upd(s.id, { name: e.target.value })} className={IN} aria-label={`Stage ${i + 1} name`} /></label>
                    <div className="block col-span-2 sm:col-span-5">
                      <label className={F} htmlFor={`stage-type-${s.id}`}>Stage type</label>
                      <select id={`stage-type-${s.id}`} value={customIds.has(s.id) ? '__custom__' : s.type} onChange={e => setType(s.id, e.target.value)}
                        className={`${IN} w-full rounded-md border px-3`} aria-label={`Stage ${i + 1} type`}>
                        <option value="">Select a type…</option>
                        {STAGE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        <option value="__custom__">Custom type…</option>
                      </select>
                      {customIds.has(s.id) && <Input value={s.type} onChange={(e: React.ChangeEvent<HTMLInputElement>) => upd(s.id, { type: e.target.value })} className={`${IN} mt-1.5`} placeholder="Enter a custom type" aria-label={`Stage ${i + 1} custom type`} autoFocus />}
                    </div>
                    <label className="block sm:col-span-2"><span className={F}>Targets</span><Input type="number" min={0} value={s.targets} onChange={(e: React.ChangeEvent<HTMLInputElement>) => upd(s.id, { targets: e.target.value })} className={IN} aria-label={`Stage ${i + 1} targets`} /></label>
                    <label className="block sm:col-span-2"><span className={F}>Hits</span><Input type="number" min={0} value={s.hits} onChange={(e: React.ChangeEvent<HTMLInputElement>) => upd(s.id, { hits: e.target.value })} className={IN} aria-label={`Stage ${i + 1} hits`} /></label>
                    <label className="block sm:col-span-2"><span className={F}>Not fired</span><Input type="number" min={0} value={s.noShots} onChange={(e: React.ChangeEvent<HTMLInputElement>) => upd(s.id, { noShots: e.target.value })} className={IN} aria-label={`Stage ${i + 1} shots not fired`} /></label>
                    <label className="block sm:col-span-2"><span className={F}>Time (s)</span><Input type="number" min={0} value={s.time} onChange={(e: React.ChangeEvent<HTMLInputElement>) => upd(s.id, { time: e.target.value })} className={IN} aria-label={`Stage ${i + 1} time`} /></label>
                    <label className="block sm:col-span-2"><span className={F}>Time limit (s)</span><Input type="number" min={0} value={s.limit} onChange={(e: React.ChangeEvent<HTMLInputElement>) => upd(s.id, { limit: e.target.value })} className={IN} aria-label={`Stage ${i + 1} time limit`} /></label>
                  </div>
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => setStages(p => [...p, { ...blankStage(p.length + 1), type: p[p.length - 1]?.type ?? '', targets: p[p.length - 1]?.targets ?? '', limit: p[p.length - 1]?.limit ?? '' }])}
            className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors">
            <Plus className="w-3.5 h-3.5" />Add stage
          </button>
        </div>

        <div className="space-y-1.5"><Label className="text-slate-300">Notes</Label><Input value={notes} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNotes(e.target.value)} className={IN} placeholder="Conditions, what went well, what to fix…" /></div>
      </div>
    </Modal>
  );
}
