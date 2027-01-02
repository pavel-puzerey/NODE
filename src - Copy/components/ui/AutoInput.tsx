import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Input } from './input'

interface AutoInputProps {
  value: string
  onChange: (v: string) => void
  /** Called when a suggestion is clicked or chosen with Enter (use it to fill related fields). */
  onPick?: (v: string) => void
  options: string[]
  className?: string
  placeholder?: string
  max?: number
}

/**
 * Text input with a suggestion list. Suggestions only help: the user can always type anything.
 * Matching is case-insensitive and word-based ("tikka tac" finds "Tikka T3x TAC A1").
 */
export function AutoInput({ value, onChange, onPick, options, className, placeholder, max = 1000 }: AutoInputProps) {
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const id = useId()

  const matches = useMemo(() => {
    const words = value.toLowerCase().split(/\s+/).filter(Boolean)
    const seen = new Set<string>()
    const list = options.filter(o => { if (seen.has(o)) return false; seen.add(o); return true })
    const found = words.length === 0 ? list : list.filter(o => { const l = o.toLowerCase(); return words.every(w => l.includes(w)) })
    // Hide the list when the field already holds exactly one match.
    if (found.length === 1 && found[0].toLowerCase() === value.trim().toLowerCase()) return []
    return found.slice(0, max)
  }, [value, options, max])

  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])
  useEffect(() => { setHi(0) }, [value])

  const listRef = useRef<HTMLUListElement>(null)
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [hi, open])

  const pick = (o: string) => { onChange(o); onPick?.(o); setOpen(false) }

  return (
    <div ref={box} className="relative">
      <Input
        value={value}
        onChange={e => { onChange(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onKeyDown={e => {
          if (!open || matches.length === 0) { if (e.key === 'ArrowDown') setOpen(true); return }
          if (e.key === 'ArrowDown') { e.preventDefault(); setHi(h => Math.min(h + 1, matches.length - 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setHi(h => Math.max(h - 1, 0)) }
          else if (e.key === 'Enter') { e.preventDefault(); pick(matches[hi]) }
          else if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) }
        }}
        className={className}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && matches.length > 0}
        aria-controls={id}
      />
      {open && matches.length > 0 && (
        <ul id={id} ref={listRef} role="listbox"
          className="absolute z-50 left-0 right-0 mt-1 max-h-72 overflow-auto rounded-md border border-slate-700 bg-slate-900 shadow-xl py-1">
          {matches.map((o, i) => (
            <li key={o} role="option" aria-selected={i === hi}
              onMouseDown={e => { e.preventDefault(); pick(o) }}
              onMouseEnter={() => setHi(i)}
              className={`px-3 py-1.5 text-sm cursor-pointer text-slate-200 ${i === hi ? 'bg-amber-500/20 text-amber-300' : 'hover:bg-slate-800'}`}>
              {o}
            </li>
          ))}
          <li aria-hidden className="sticky bottom-0 px-3 py-1 text-xs text-slate-400 bg-slate-900 border-t border-slate-700">
          </li>
        </ul>
      )}
    </div>
  )
}
