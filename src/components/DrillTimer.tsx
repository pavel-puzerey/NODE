import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Play, Square, Plus, Trash2, Volume2, Upload } from 'lucide-react';
import {
  useTimerSettings, SoundEngine, PRESETS, MAX_CUSTOM_SOUND_BYTES,
  SoundSpec, TimerWarning, PresetName,
} from '../hooks/useDrillTimer';
import { generateId } from '../utils/id';

const fieldCls = 'bg-slate-950 border border-slate-700 text-white text-sm rounded-md px-2 h-9 focus:outline-none focus:border-amber-600';

type Phase = 'idle' | 'delay' | 'running' | 'done';

function fmt(sec: number) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${m}:${r.toFixed(1).padStart(4, '0')}`;
}

// ── One sound editor row ──────────────────────────────────────────────────────
function SoundEditor({
  label, sound, onChange, onTest,
}: { label: React.ReactNode; sound: SoundSpec; onChange: (s: SoundSpec) => void; onTest: (s: SoundSpec) => void }) {
  const [err, setErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!f.type.startsWith('audio/')) { setErr('Choose an audio file.'); return; }
    if (f.size > MAX_CUSTOM_SOUND_BYTES) { setErr(`File is too large (max ${Math.round(MAX_CUSTOM_SOUND_BYTES / 1024)} KB). Use a short clip.`); return; }
    const reader = new FileReader();
    reader.onload = () => {
      setErr(null);
      onChange({ ...sound, kind: 'custom', dataUrl: String(reader.result), fileName: f.name });
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="text-xs text-slate-300 w-full sm:w-auto sm:min-w-[110px]">{label}</div>
        <select
          className={fieldCls}
          value={sound.kind === 'custom' ? 'custom' : sound.preset}
          onChange={e => {
            const v = e.target.value;
            if (v === 'custom') { fileRef.current?.click(); return; }
            onChange({ ...sound, kind: 'preset', preset: v as PresetName });
          }}
        >
          {PRESETS.map(p => <option key={p} value={p}>{p}</option>)}
          <option value="custom">{sound.dataUrl ? `Custom: ${sound.fileName ?? 'file'}` : 'Upload custom…'}</option>
        </select>
        <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={onFile} />
        {sound.kind === 'custom' && (
          <button onClick={() => fileRef.current?.click()} className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
            <Upload className="w-3.5 h-3.5" />Replace
          </button>
        )}
        <button onClick={() => onTest(sound)} className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1" aria-label="Test sound">
          <Volume2 className="w-3.5 h-3.5" />Test
        </button>
      </div>
      <div className="flex items-center gap-3 flex-wrap pl-0 sm:pl-[118px]">
        {sound.kind === 'preset' && (
          <label className="flex items-center gap-2 text-[11px] text-slate-400">
            Pitch
            <input type="range" min={200} max={2400} step={50} value={sound.freq}
              onChange={e => onChange({ ...sound, freq: Number(e.target.value) })} className="w-28 accent-amber-500" />
            <span className="w-12 text-slate-500">{sound.freq} Hz</span>
          </label>
        )}
        <label className="flex items-center gap-2 text-[11px] text-slate-400">
          Volume
          <input type="range" min={0.1} max={1} step={0.05} value={sound.volume}
            onChange={e => onChange({ ...sound, volume: Number(e.target.value) })} className="w-24 accent-amber-500" />
          <span className="w-8 text-slate-500">{Math.round(sound.volume * 100)}%</span>
        </label>
      </div>
      {err && <p className="text-[11px] text-red-400 pl-0 sm:pl-[118px]">{err}</p>}
    </div>
  );
}

// ── Timer modal ───────────────────────────────────────────────────────────────
export function DrillTimer({ drillName, initialPar, onClose }: {
  drillName?: string; initialPar?: number; onClose: () => void;
}) {
  const { settings, update, loaded, saveError } = useTimerSettings();
  const engine = useRef<SoundEngine>(new SoundEngine());
  const [phase, setPhase] = useState<Phase>('idle');
  const [display, setDisplay] = useState(0);        // seconds shown on the clock
  const [flash, setFlash] = useState(false);
  const raf = useRef<ReturnType<typeof setInterval> | null>(null);
  const appliedInitial = useRef(false);

  // apply the par suggested by the drill once settings are loaded
  useEffect(() => {
    if (loaded && initialPar && !appliedInitial.current) {
      appliedInitial.current = true;
      update({ parSeconds: initialPar });
    }
  }, [loaded, initialPar, update]);

  const stop = () => {
    if (raf.current) { clearInterval(raf.current); raf.current = null; }
  };
  useEffect(() => stop, []);

  const sortedWarnings = useMemo(
    () => [...settings.warnings].sort((a, b) => b.atRemaining - a.atRemaining),
    [settings.warnings]
  );

  const test = async (s: SoundSpec) => {
    await engine.current.unlock();
    await engine.current.preload(s);
    engine.current.play(s);
  };

  const start = async () => {
    const eng = engine.current;
    await eng.unlock();                       // inside the click gesture
    await Promise.all([settings.startSound, settings.endSound, ...settings.warnings.map(w => w.sound)].map(s => eng.preload(s)));

    const par = Math.max(1, settings.parSeconds);
    const delay = Math.max(0, settings.startDelay) + (settings.randomDelay ? Math.random() * 3 : 0);
    const t0 = performance.now();
    const fired = new Set<string>();
    let started = delay === 0;
    let runStart = t0 + delay * 1000;
    if (started) eng.play(settings.startSound);

    setPhase(delay === 0 ? 'running' : 'delay');
    setDisplay(delay === 0 ? par : delay);
    stop();
    raf.current = setInterval(() => {
      const now = performance.now();
      if (!started) {
        if (now < runStart) { setDisplay((runStart - now) / 1000); return; }
        started = true; runStart = now; eng.play(settings.startSound); setPhase('running');
      }
      const remaining = par - (now - runStart) / 1000;
      for (const w of sortedWarnings) {
        if (w.atRemaining < par && remaining <= w.atRemaining && !fired.has(w.id)) {
          fired.add(w.id); eng.play(w.sound);
          setFlash(true); setTimeout(() => setFlash(false), 250);
        }
      }
      if (remaining <= 0) {
        stop(); eng.play(settings.endSound); setDisplay(0); setPhase('done');
        setFlash(true); setTimeout(() => setFlash(false), 600);
        return;
      }
      setDisplay(remaining);
    }, 30);
  };

  const cancel = () => { stop(); setPhase('idle'); setDisplay(0); };

  const updateWarning = (id: string, patch: Partial<TimerWarning>) =>
    update({ warnings: settings.warnings.map(w => w.id === id ? { ...w, ...patch } : w) });
  const addWarning = () => {
    const last = sortedWarnings[sortedWarnings.length - 1];
    const at = Math.max(1, Math.min(settings.parSeconds - 1, last ? Math.max(1, Math.floor(last.atRemaining / 2)) : 10));
    update({
      warnings: [...settings.warnings, {
        id: generateId(), atRemaining: at,
        sound: { kind: 'preset', preset: 'Beep', freq: 1000, volume: 0.7 },
      }],
    });
  };

  const running = phase === 'delay' || phase === 'running';
  const clockColor = phase === 'done' ? 'text-red-400' : phase === 'delay' ? 'text-slate-400' : 'text-amber-400';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && !running && onClose()}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-700 overflow-hidden" style={{ backgroundColor: '#111' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div>
            <h3 className="text-white font-semibold">Par Timer</h3>
            {drillName && <p className="text-xs text-slate-500 mt-0.5">{drillName}</p>}
          </div>
          <button onClick={() => { cancel(); onClose(); }} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-5 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Clock */}
          <div className={`rounded-lg border border-slate-800 text-center py-6 transition-colors ${flash ? 'bg-amber-500/20' : 'bg-slate-950'}`}>
            <p className="text-[10px] uppercase tracking-widest text-slate-500">
              {phase === 'delay' ? 'Get ready' : phase === 'running' ? 'Time remaining' : phase === 'done' ? 'Time' : 'Par time'}
            </p>
            <p className={`font-mono font-bold text-6xl tabular-nums ${clockColor}`}>
              {phase === 'idle' ? fmt(settings.parSeconds) : fmt(display)}
            </p>
            <div className="mt-4">
              {running ? (
                <button onClick={cancel} className="h-10 px-6 rounded-md bg-red-700 hover:bg-red-600 text-white text-sm flex items-center gap-2 mx-auto">
                  <Square className="w-4 h-4" />Stop
                </button>
              ) : (
                <button onClick={start} disabled={!loaded} className="h-10 px-6 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-sm flex items-center gap-2 mx-auto disabled:opacity-40">
                  <Play className="w-4 h-4" />{phase === 'done' ? 'Run again' : 'Start'}
                </button>
              )}
            </div>
          </div>

          {saveError && <p className="text-xs text-red-400">Could not save timer settings: {saveError}</p>}

          {/* Settings (locked while running) */}
          <fieldset disabled={running} className={`space-y-4 ${running ? 'opacity-50' : ''}`}>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs text-slate-400">Par time (seconds)
                <input type="number" min={1} max={3600} value={settings.parSeconds}
                  onChange={e => update({ parSeconds: Math.max(1, Number(e.target.value) || 1) })} className={`${fieldCls} w-full`} />
              </label>
              <label className="space-y-1 text-xs text-slate-400">Start delay (seconds)
                <input type="number" min={0} max={30} value={settings.startDelay}
                  onChange={e => update({ startDelay: Math.max(0, Number(e.target.value) || 0) })} className={`${fieldCls} w-full`} />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-400">
              <input type="checkbox" checked={settings.randomDelay} onChange={e => update({ randomDelay: e.target.checked })} className="accent-amber-500" />
              Add a random 0–3 s to the delay
            </label>

            <div className="space-y-3 border-t border-slate-800 pt-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Sounds</p>
              <SoundEditor label="Start signal" sound={settings.startSound} onChange={s => update({ startSound: s })} onTest={test} />
              <SoundEditor label="End signal" sound={settings.endSound} onChange={s => update({ endSound: s })} onTest={test} />
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Warnings</p>
                <button onClick={addWarning} className="text-xs text-slate-300 hover:text-white flex items-center gap-1"><Plus className="w-3.5 h-3.5" />Add warning</button>
              </div>
              {settings.warnings.length === 0 && <p className="text-xs text-slate-600">No warnings. Only the start and end signals will sound.</p>}
              {sortedWarnings.map(w => (
                <div key={w.id} className="rounded-md border border-slate-800 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-slate-400">
                      At
                      <input type="number" min={1} max={Math.max(1, settings.parSeconds - 1)} value={w.atRemaining}
                        onChange={e => updateWarning(w.id, { atRemaining: Math.max(1, Number(e.target.value) || 1) })}
                        className={`${fieldCls} w-20`} />
                      s remaining
                    </label>
                    <button onClick={() => update({ warnings: settings.warnings.filter(x => x.id !== w.id) })} className="text-red-500 hover:text-red-400" aria-label="Remove warning">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {w.atRemaining >= settings.parSeconds && <p className="text-[11px] text-amber-500">This warning is at or beyond the par time and will not sound.</p>}
                  <SoundEditor label="Sound" sound={w.sound} onChange={s => updateWarning(w.id, { sound: s })} onTest={test} />
                </div>
              ))}
            </div>
          </fieldset>
          <p className="text-[10px] text-slate-600">Settings are saved to your account. Custom sounds should be short clips under {Math.round(MAX_CUSTOM_SOUND_BYTES / 1024)} KB. Keep the screen on and the volume up while running.</p>
        </div>
      </div>
    </div>
  );
}
