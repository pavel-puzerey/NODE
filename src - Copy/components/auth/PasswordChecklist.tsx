import { Check, Circle } from 'lucide-react'
import { passwordRules, passwordScore } from '../../utils/validation'

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong']
const COLORS = ['bg-slate-700', 'bg-red-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500']

/** Strength bar plus the list of rules, ticked off as the password meets them. */
export function PasswordChecklist({ password, email, name }: { password: string; email?: string; name?: string }) {
  const ctx = { email, name }
  const rules = passwordRules(password, ctx)
  const score = passwordScore(password, ctx)
  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {[1, 2, 3, 4].map(i => <span key={i} className={`h-1.5 flex-1 rounded-full ${score >= i ? COLORS[score] : 'bg-slate-700'}`} />)}
        </div>
        <span className="text-xs text-slate-400 w-12 text-right">{password ? LABELS[score] : ''}</span>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
        {rules.map(r => (
          <li key={r.id} className={`flex items-center gap-1.5 text-xs ${r.ok ? 'text-emerald-400' : 'text-slate-400'}`}>
            {r.ok ? <Check className="w-3 h-3 flex-shrink-0" aria-hidden="true" /> : <Circle className="w-3 h-3 flex-shrink-0" aria-hidden="true" />}
            <span>{r.label}<span className="sr-only">{r.ok ? ', met' : ', not met'}</span></span>
          </li>
        ))}
      </ul>
    </div>
  )
}
