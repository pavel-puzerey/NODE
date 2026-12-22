import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

// Timer settings are stored in Supabase (table: drill_timer_settings, one row per user,
// settings in a jsonb column) so par times, warnings and sounds persist across devices.

export const PRESETS = ['Beep', 'Double beep', 'Triple beep', 'Buzzer', 'Bell', 'Chirp'] as const
export type PresetName = typeof PRESETS[number]

export const MAX_CUSTOM_SOUND_BYTES = 400 * 1024

export interface SoundSpec {
  kind: 'preset' | 'custom'
  preset: PresetName
  freq: number          // Hz, used by synthesized presets
  volume: number        // 0–1
  dataUrl?: string      // custom uploaded audio (data URL)
  fileName?: string
}

export interface TimerWarning {
  id: string
  atRemaining: number   // seconds before the end
  sound: SoundSpec
}

export interface TimerSettings {
  parSeconds: number
  startDelay: number        // seconds before the clock starts
  randomDelay: boolean      // add 0–3 s random extra delay
  startSound: SoundSpec
  endSound: SoundSpec
  warnings: TimerWarning[]
}

export const DEFAULT_SETTINGS: TimerSettings = {
  parSeconds: 30,
  startDelay: 3,
  randomDelay: false,
  startSound: { kind: 'preset', preset: 'Beep', freq: 1200, volume: 0.8 },
  endSound: { kind: 'preset', preset: 'Buzzer', freq: 400, volume: 0.9 },
  warnings: [
    { id: 'w1', atRemaining: 10, sound: { kind: 'preset', preset: 'Double beep', freq: 900, volume: 0.7 } },
  ],
}

function merge(raw: any): TimerSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_SETTINGS
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    startSound: { ...DEFAULT_SETTINGS.startSound, ...(raw.startSound ?? {}) },
    endSound: { ...DEFAULT_SETTINGS.endSound, ...(raw.endSound ?? {}) },
    warnings: Array.isArray(raw.warnings) ? raw.warnings : DEFAULT_SETTINGS.warnings,
  }
}

export function useTimerSettings() {
  const { user } = useAuth()
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS)
  const [loaded, setLoaded] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = useRef(settings)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user) { setLoaded(true); return }
      const { data, error } = await supabase
        .from('drill_timer_settings').select('settings').eq('user_id', user.id).maybeSingle()
      if (error) console.error('fetch drill_timer_settings:', error.message)
      if (!cancelled) {
        if (data?.settings) { const s = merge(data.settings); latest.current = s; setSettings(s) }
        setLoaded(true)
      }
    }
    load()
    return () => { cancelled = true }
  }, [user])

  const persist = useCallback(async () => {
    if (!user) return
    const { error } = await supabase
      .from('drill_timer_settings')
      .upsert({ user_id: user.id, settings: latest.current, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    if (error) { console.error('save drill_timer_settings:', error.message); setSaveError(error.message) }
    else setSaveError(null)
  }, [user])

  const update = useCallback((patch: Partial<TimerSettings>) => {
    const next = { ...latest.current, ...patch }
    latest.current = next
    setSettings(next)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(persist, 700)
  }, [persist])

  // flush a pending save when the panel unmounts
  useEffect(() => () => {
    if (timer.current) { clearTimeout(timer.current); persist() }
  }, [persist])

  return { settings, update, loaded, saveError }
}

// ── Sound engine (Web Audio) ─────────────────────────────────────────────────

export class SoundEngine {
  private ctx: AudioContext | null = null
  private cache = new Map<string, AudioBuffer>()

  /** Must be called from a user gesture (e.g. the Start button) so the browser allows audio. */
  async unlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext
      this.ctx = new Ctor()
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume()
  }

  async preload(spec: SoundSpec) {
    if (spec.kind !== 'custom' || !spec.dataUrl || !this.ctx || this.cache.has(spec.dataUrl)) return
    try {
      const buf = await (await fetch(spec.dataUrl)).arrayBuffer()
      this.cache.set(spec.dataUrl, await this.ctx.decodeAudioData(buf))
    } catch (e) { console.error('decode custom sound failed', e) }
  }

  play(spec: SoundSpec) {
    const ctx = this.ctx
    if (!ctx) return
    const vol = Math.max(0, Math.min(1, spec.volume))
    if (spec.kind === 'custom' && spec.dataUrl) {
      const buf = this.cache.get(spec.dataUrl)
      if (buf) {
        const src = ctx.createBufferSource(); const g = ctx.createGain()
        src.buffer = buf; g.gain.value = vol
        src.connect(g).connect(ctx.destination); src.start()
        return
      }
    }
    const t0 = ctx.currentTime
    const tone = (start: number, dur: number, freq: number, type: OscillatorType = 'sine') => {
      const o = ctx.createOscillator(); const g = ctx.createGain()
      o.type = type; o.frequency.setValueAtTime(freq, t0 + start)
      g.gain.setValueAtTime(0.0001, t0 + start)
      g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t0 + start + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur)
      o.connect(g).connect(ctx.destination)
      o.start(t0 + start); o.stop(t0 + start + dur + 0.02)
    }
    const f = spec.freq || 1000
    switch (spec.preset) {
      case 'Double beep': tone(0, 0.12, f); tone(0.2, 0.12, f); break
      case 'Triple beep': tone(0, 0.1, f); tone(0.16, 0.1, f); tone(0.32, 0.1, f); break
      case 'Buzzer': tone(0, 0.9, f, 'sawtooth'); break
      case 'Bell': tone(0, 1.2, f, 'triangle'); tone(0, 1.2, f * 2.01, 'sine'); break
      case 'Chirp': {
        const o = ctx.createOscillator(); const g = ctx.createGain()
        o.frequency.setValueAtTime(f * 0.7, t0); o.frequency.exponentialRampToValueAtTime(f * 1.6, t0 + 0.15)
        g.gain.setValueAtTime(Math.max(vol, 0.0002), t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2)
        o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + 0.22); break
      }
      default: tone(0, 0.35, f)
    }
  }
}
