import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Trash2, MapPin, Clock, ChevronLeft, ChevronRight, X, Save, Trophy, Target, CalendarClock, ChevronDown, ChevronUp } from 'lucide-react';
import { MatchEvent } from '../types';
import { generateId } from '../utils/id';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, getDay } from 'date-fns';
import { useBackClose } from '../utils/backNav';

interface MatchCalendarProps {
  matches: MatchEvent[];
  setMatches: (matches: MatchEvent[] | ((prev: MatchEvent[]) => MatchEvent[])) => void;
}

const EMPTY_FORM = {
  name: '', date: '', time: '', isAllDay: false, reminder: 'none' as const, notes: '', location: '', eventUrl: '',
  rounds: '', impacts: '', totalPoints: '', division: '',
};

const DIVISIONS = ['Open', 'Tactical', 'Gas Gun', 'Sportsman', 'Production'] as const;

function formatTime(time: string | null | undefined): string {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  if (isNaN(h)) return time;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T12:00:00');
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function MatchCalendar({ matches, setMatches }: MatchCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  useBackClose(modalOpen, () => setModalOpen(false));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<typeof EMPTY_FORM & { reminder: 'none'|'1day'|'1week'|'1month' }>(EMPTY_FORM as any);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [expandedYear, setExpandedYear] = useState<string | null>(null);
  const [upcomingOpen, setUpcomingOpen] = useState(true);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);

  const monthMatches = matches
    .filter(m => {
      const d = new Date(m.date + 'T12:00:00');
      return isSameMonth(d, currentMonth);
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // ── Tally of matches shot to date (past events only) ──
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const pastMatches = matches.filter(m => new Date(m.date + 'T12:00:00') < today);
  const upcomingMatches = matches
    .filter(m => new Date(m.date + 'T12:00:00') >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const totalShot = pastMatches.length;
  const byYear = pastMatches.reduce((acc: Record<string, number>, m) => {
    const yr = m.date.slice(0, 4);
    acc[yr] = (acc[yr] || 0) + 1;
    return acc;
  }, {});
  const yearsDesc = Object.keys(byYear).sort((a, b) => b.localeCompare(a));
  const thisYear = String(new Date().getFullYear());

  const openAdd = (date?: string) => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM as any, date: date || '' });
    setModalOpen(true);
  };

  const openEdit = (match: MatchEvent) => {
    setEditingId(match.id);
    setFormData({
      name: match.name,
      date: match.date,
      time: match.time || '',
      isAllDay: match.isAllDay || false,
      reminder: (match.reminder as any) || 'none',
      notes: match.notes || '',
      location: (match as any).location || '',
      eventUrl: (match as any).eventUrl || '',
      rounds: (match as any).rounds != null ? String((match as any).rounds) : '',
      impacts: (match as any).impacts != null ? String((match as any).impacts) : '',
      totalPoints: (match as any).totalPoints != null ? String((match as any).totalPoints) : '',
      division: (match as any).division || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.date) return;
    const rounds = parseFloat(formData.rounds) || 0;
    const impacts = parseFloat(formData.impacts) || 0;
    const totalPoints = parseFloat(formData.totalPoints) || 0;
    const successRate = rounds > 0 ? (impacts / rounds) * 100 : null;
    const dropped = rounds > 0 ? Math.max(0, rounds - impacts) : null;

    const perfFields = {
      rounds: formData.rounds ? rounds : undefined,
      impacts: formData.impacts ? impacts : undefined,
      successRate: successRate != null ? Math.round(successRate * 10) / 10 : undefined,
      dropped: dropped != null ? dropped : undefined,
      totalPoints: formData.totalPoints ? totalPoints : undefined,
      score: (formData.impacts && formData.totalPoints) ? impacts : undefined,
      division: formData.division || undefined,
    };

    if (editingId) {
      setMatches(matches.map(m => m.id === editingId ? {
        ...m, name: formData.name, date: formData.date,
        time: formData.isAllDay ? null : formData.time,
        isAllDay: formData.isAllDay, reminder: formData.reminder,
        notes: formData.notes || undefined,
        location: formData.location || undefined,
        eventUrl: formData.eventUrl || undefined,
        ...perfFields,
      } as any : m));
    } else {
      const newMatch: any = {
        id: generateId(), name: formData.name, date: formData.date,
        time: formData.isAllDay ? null : formData.time,
        isAllDay: formData.isAllDay, reminder: formData.reminder,
        notes: formData.notes || undefined,
        location: formData.location || undefined,
        eventUrl: formData.eventUrl || undefined,
        ...perfFields,
      };
      setMatches([...matches, newMatch].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this match?')) {
      setMatches(matches.filter(m => m.id !== id));
      setModalOpen(false);
    }
  };

  const getMatchesForDay = (day: Date) =>
    matches.filter(m => isSameDay(new Date(m.date + 'T12:00:00'), day));

  const totalCells = startPad + days.length;
  const trailingPad = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Match Calendar</h2>
        </div>
        <button
          onClick={() => openAdd()}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />Add Match
        </button>
      </div>

      {/* ── Upcoming matches ── */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <button
          className="w-full flex items-center gap-4 px-4 py-3 hover:bg-slate-800/50 transition-colors"
          onClick={() => setUpcomingOpen(o => !o)}
        >
          <div className="flex items-center gap-2 flex-shrink-0">
            <CalendarClock className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Upcoming</span>
          </div>
          <span className="text-2xl font-bold text-white leading-none">{upcomingMatches.length}</span>
          {upcomingMatches.length > 0 && (
            <span className="text-xs text-slate-500 ml-auto">
              Next: <span className="text-amber-400 font-semibold">{upcomingMatches[0].name}</span>
              <span className="ml-1 text-slate-600">· in {daysUntil(upcomingMatches[0].date)}d</span>
            </span>
          )}
          {upcomingMatches.length === 0 && (
            <span className="text-xs text-slate-600 ml-2">No upcoming matches scheduled</span>
          )}
          <span className="ml-auto flex-shrink-0 text-slate-600">
            {upcomingOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>
        </button>

        {upcomingOpen && upcomingMatches.length > 0 && (
          <div className="border-t border-slate-800 px-4 pb-4 pt-3 space-y-1.5">
            {upcomingMatches.map(m => {
              const days = daysUntil(m.date);
              const division = (m as any).division;
              const location = (m as any).location;
              const eventUrl = (m as any).eventUrl;
              const isImminent = days <= 7;
              return (
                <button
                  key={m.id}
                  onClick={() => openEdit(m)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-900/40 rounded-md transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex flex-col items-center rounded px-1.5 py-0.5 flex-shrink-0 text-center"
                      style={{ backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}
                    >
                      <span className="text-amber-400 text-[9px] font-bold uppercase leading-none">
                        {format(new Date(m.date + 'T12:00:00'), 'MMM')}
                      </span>
                      <span className="text-white text-xs font-bold leading-none mt-0.5">
                        {format(new Date(m.date + 'T12:00:00'), 'd')}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{m.name}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {location && <span className="text-[10px] text-slate-500 flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" />{location}</span>}
                        {division && <span className="text-[10px] text-amber-500/80 font-semibold">{division}</span>}
                        {!m.isAllDay && m.time && (
                          <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                            <Clock className="w-2.5 h-2.5" />{formatTime(m.time)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className={`text-sm font-bold ${isImminent ? 'text-amber-400' : 'text-slate-400'}`}>
                      {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d`}
                    </p>
                    {eventUrl && (
                      <a
                        href={eventUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="text-[10px] text-amber-600 hover:text-amber-400 transition-colors"
                      >
                        Register ↗
                      </a>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Matches shot tally + year drill-down ── */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        {/* Summary row */}
        <div className="flex items-center gap-4 px-4 py-3 flex-wrap">
          <div className="flex items-center gap-2 flex-shrink-0">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Matches Shot</span>
          </div>
          <span className="text-2xl font-bold text-white leading-none">{totalShot}</span>
          {yearsDesc.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap border-l border-slate-800 pl-4">
              {yearsDesc.map(yr => (
                <button
                  key={yr}
                  onClick={() => setExpandedYear(expandedYear === yr ? null : yr)}
                  className={`text-xs px-2 py-0.5 rounded transition-colors ${
                    yr === expandedYear
                      ? 'bg-amber-500 text-slate-900 font-bold'
                      : yr === thisYear
                        ? 'bg-amber-900/30 text-amber-400 font-semibold hover:bg-amber-900/50'
                        : 'text-slate-500 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {yr}: {byYear[yr]}
                </button>
              ))}
            </div>
          )}
          {totalShot === 0 && (
            <span className="text-xs text-slate-600">No matches logged yet — past events will tally here</span>
          )}
        </div>

        {/* Year drill-down panel */}
        {expandedYear && (() => {
          const yearMatches = pastMatches
            .filter(m => m.date.slice(0, 4) === expandedYear)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          const totalRounds = yearMatches.reduce((s, m) => s + ((m as any).rounds || 0), 0);
          const totalImpacts = yearMatches.reduce((s, m) => s + ((m as any).impacts || 0), 0);
          const overallRate = totalRounds > 0 ? ((totalImpacts / totalRounds) * 100).toFixed(1) : null;

          return (
            <div className="border-t border-slate-800 px-4 pb-4 pt-3">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-white">{expandedYear} — {yearMatches.length} {yearMatches.length === 1 ? 'match' : 'matches'}</span>
                {overallRate && (
                  <span className="text-xs text-slate-500">
                    Overall: <span className="text-amber-400 font-semibold">{totalImpacts}/{totalRounds}</span>
                    <span className="text-slate-600 mx-1">·</span>
                    <span className="text-amber-400 font-semibold">{overallRate}%</span>
                  </span>
                )}
              </div>
              <div className="space-y-1.5">
                {yearMatches.map(m => {
                  const sr = (m as any).successRate;
                  const impacts = (m as any).impacts;
                  const rounds = (m as any).rounds;
                  const division = (m as any).division;
                  const location = (m as any).location;
                  return (
                    <button
                      key={m.id}
                      onClick={() => openEdit(m)}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-900/40 rounded-md transition-colors text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="flex flex-col items-center rounded px-1.5 py-0.5 flex-shrink-0 text-center"
                          style={{ backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}
                        >
                          <span className="text-amber-400 text-[9px] font-bold uppercase leading-none">
                            {format(new Date(m.date + 'T12:00:00'), 'MMM')}
                          </span>
                          <span className="text-white text-xs font-bold leading-none mt-0.5">
                            {format(new Date(m.date + 'T12:00:00'), 'd')}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{m.name}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            {location && <span className="text-[10px] text-slate-500 flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" />{location}</span>}
                            {division && <span className="text-[10px] text-amber-500/80 font-semibold">{division}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        {sr != null ? (
                          <>
                            <p className="text-sm font-bold text-amber-400">{sr}%</p>
                            <p className="text-[10px] text-slate-500">{impacts}/{rounds}</p>
                          </>
                        ) : (
                          <p className="text-[10px] text-slate-700">no data</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      <div className="flex gap-4 items-start">

        {/* ── Calendar ── */}
        <div className="flex-1 min-w-0">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-white">{format(currentMonth, 'MMMM yyyy')}</span>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day-of-week headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div
                key={d}
                style={{ textAlign: 'center' }}
                className="text-xs text-slate-600 font-semibold py-1.5 border-b border-slate-800"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}
            className="border-l border-slate-800"
          >
            {/* Leading padding */}
            {Array.from({ length: startPad }).map((_, i) => (
              <div
                key={`pad-s-${i}`}
                style={{ minHeight: '80px' }}
                className="border-r border-b border-slate-800 bg-slate-950/40"
              />
            ))}

            {/* Actual days */}
            {days.map(day => {
              const dayStr = format(day, 'yyyy-MM-dd');
              const dayMatches = getMatchesForDay(day);
              const isToday = isSameDay(day, new Date());
              const isHovered = hoveredDay === dayStr;

              return (
                <div
                  key={dayStr}
                  style={{ minHeight: '80px', minWidth: 0, overflow: 'hidden' }}
                  className="border-r border-b border-slate-800 bg-slate-950 p-1.5 relative"
                  onMouseEnter={() => setHoveredDay(dayStr)}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  {/* Date number + add button */}
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-semibold w-5 h-5 flex items-center justify-center rounded-full ${
                        isToday
                          ? 'bg-amber-500 text-slate-900'
                          : 'text-slate-500'
                      }`}
                    >
                      {format(day, 'd')}
                    </span>
                    {isHovered && dayMatches.length === 0 && (
                      <button
                        onClick={() => openAdd(dayStr)}
                        className="w-4 h-4 rounded-full bg-amber-700/70 hover:bg-amber-500 flex items-center justify-center transition-colors"
                      >
                        <Plus className="w-2.5 h-2.5 text-white" />
                      </button>
                    )}
                  </div>

                  {/* Events */}
                  <div className="space-y-0.5">
                    {dayMatches.map(m => (
                      <button
                        key={m.id}
                        onClick={() => openEdit(m)}
                        className="w-full text-left text-[10px] px-1.5 py-1 rounded truncate font-semibold transition-colors leading-tight block"
                        style={{ backgroundColor: 'rgba(245,158,11,0.18)', color: '#fbbf24' }}
                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(245,158,11,0.35)')}
                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(245,158,11,0.18)')}
                        title={m.name}
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Trailing padding */}
            {Array.from({ length: trailingPad }).map((_, i) => (
              <div
                key={`pad-e-${i}`}
                style={{ minHeight: '80px' }}
                className="border-r border-b border-slate-800 bg-slate-950/40"
              />
            ))}
          </div>
        </div>

        {/* ── Event sidebar ── */}
        <div className="w-48 flex-shrink-0">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
            {format(currentMonth, 'MMMM')}
          </p>
          {monthMatches.length === 0 ? (
            <div className="text-center py-8 px-4 border-2 border-dashed border-slate-800 rounded-lg">
              <p className="text-slate-600 text-xs">No events this month</p>
            </div>
          ) : (
            <div className="space-y-2">
              {monthMatches.map(match => (
                <button
                  key={match.id}
                  onClick={() => openEdit(match)}
                  className="w-full text-left p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-900/50 rounded-md transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <div
                      className="flex flex-col items-center rounded px-1 py-0.5 flex-shrink-0"
                      style={{ backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)' }}
                    >
                      <span className="text-amber-400 text-[9px] font-bold uppercase leading-none">
                        {format(new Date(match.date + 'T12:00:00'), 'MMM')}
                      </span>
                      <span className="text-white text-sm font-bold leading-none">
                        {format(new Date(match.date + 'T12:00:00'), 'd')}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-xs font-medium truncate">{match.name}</p>
                      {!match.isAllDay && match.time && (
                        <p className="text-slate-500 text-[10px] flex items-center gap-0.5 mt-0.5">
                          <Clock className="w-2.5 h-2.5" />{formatTime(match.time)}
                        </p>
                      )}
                      {(match as any).location && (
                        <p className="text-slate-500 text-[10px] flex items-center gap-0.5 truncate mt-0.5">
                          <MapPin className="w-2.5 h-2.5 flex-shrink-0" />{(match as any).location}
                        </p>
                      )}
                      {(match as any).division && (
                        <p className="text-amber-500/80 text-[10px] font-semibold mt-0.5">{(match as any).division}</p>
                      )}
                      {(match as any).successRate != null && (
                        <p className="text-slate-400 text-[10px] mt-0.5">
                          {(match as any).impacts}/{(match as any).rounds} · {(match as any).successRate}%
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Modal ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-700 overflow-hidden"
            style={{ backgroundColor: '#111' }}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <h3 className="text-white font-semibold">{editingId ? 'Edit Match' : 'Add Match'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-4 space-y-3 max-h-[70vh] overflow-y-auto">
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Match Name *</Label>
                <Input value={formData.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" placeholder="e.g., Club Monthly Match" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-slate-400 text-xs">Date *</Label>
                  <Input type="date" value={formData.date} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, date: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" />
                </div>
                <div className="space-y-1">
                  <Label className="text-slate-400 text-xs">Time</Label>
                  <Input type="time" value={formData.time} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, time: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Location</Label>
                <Input value={formData.location} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, location: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" placeholder="e.g., Ridgeline Rifle Club" />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Event URL</Label>
                <Input value={formData.eventUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, eventUrl: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" placeholder="https://practiscore.com/..." />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Notes</Label>
                <Input value={formData.notes} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, notes: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" placeholder="Stages, fees, gear notes…" />
              </div>

              {/* ── Performance fields ── */}
              <div className="pt-2 border-t border-slate-800">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Target className="w-3 h-3" />Performance
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-slate-400 text-xs">Division</Label>
                    <Select value={formData.division} onValueChange={(v: any) => setFormData({ ...formData, division: v })}>
                      <SelectTrigger className="bg-slate-900 border-slate-700 text-white h-9"><SelectValue placeholder="Select…" /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-700">
                        {DIVISIONS.map(d => <SelectItem key={d} value={d} className="text-white">{d}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-slate-400 text-xs">Rounds Shot</Label>
                    <Input type="number" value={formData.rounds} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, rounds: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" placeholder="e.g. 120" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-slate-400 text-xs">Impacts</Label>
                    <Input type="number" value={formData.impacts} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, impacts: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" placeholder="e.g. 98" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-slate-400 text-xs">Total Possible Points</Label>
                    <Input type="number" value={formData.totalPoints} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, totalPoints: e.target.value })} className="bg-slate-900 border-slate-700 text-white h-9" placeholder="e.g. 120" />
                  </div>
                </div>
                {/* Live calculated preview */}
                {(formData.rounds && formData.impacts) && (
                  <div className="flex items-center gap-3 mt-2 px-3 py-2 bg-slate-950 border border-slate-800 rounded-md">
                    <span className="text-xs text-slate-500">
                      Success: <span className="text-amber-400 font-semibold">{((parseFloat(formData.impacts) / parseFloat(formData.rounds)) * 100).toFixed(1)}%</span>
                    </span>
                    <span className="text-xs text-slate-500">
                      Dropped: <span className="text-red-400 font-semibold">{Math.max(0, parseFloat(formData.rounds) - parseFloat(formData.impacts))}</span>
                    </span>
                    {formData.totalPoints && (
                      <span className="text-xs text-slate-500">
                        Score: <span className="text-white font-semibold">{formData.impacts}/{formData.totalPoints}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <Label className="text-slate-400 text-xs">Reminder</Label>
                <Select value={formData.reminder} onValueChange={(v: any) => setFormData({ ...formData, reminder: v })}>
                  <SelectTrigger className="bg-slate-900 border-slate-700 text-white h-9"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700">
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="1day">1 Day Before</SelectItem>
                    <SelectItem value="1week">1 Week Before</SelectItem>
                    <SelectItem value="1month">1 Month Before</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="px-5 py-4 border-t border-slate-800 flex items-center justify-between">
              <div>
                {editingId && (
                  <button
                    onClick={() => handleDelete(editingId)}
                    className="text-xs text-red-500 hover:text-red-400 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />Delete
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setModalOpen(false)} variant="outline" className="border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 h-9 text-xs">Cancel</Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.name || !formData.date}
                  className="bg-amber-600 hover:bg-amber-700 text-white h-9 text-xs disabled:opacity-40"
                >
                  <Save className="w-3.5 h-3.5 mr-1.5" />{editingId ? 'Save Changes' : 'Add Match'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
