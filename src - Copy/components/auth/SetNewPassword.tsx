import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Loader2 } from 'lucide-react'
import { PasswordChecklist } from './PasswordChecklist'
import { passwordError } from '../../utils/validation'

/** Shown after someone follows the link in a password-reset email. */
export function SetNewPassword({ email, onDone }: { email?: string; onDone: () => void }) {
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const bad = passwordError(pw, { email })
    if (bad) { setError(bad); return }
    if (pw !== confirm) { setError('The two passwords do not match.'); return }
    setBusy(true); setError(null)
    const { error: err } = await supabase.auth.updateUser({ password: pw })
    setBusy(false)
    if (err) { setError(err.message); return }
    onDone()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md bg-slate-900 border-slate-800 shadow-2xl shadow-black/50">
        <CardHeader>
          <CardTitle className="text-white text-xl">Choose a new password</CardTitle>
          <CardDescription className="text-slate-400">You followed a reset link. Set a new password to finish.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="np-1" className="text-slate-300">New password</Label>
              <Input id="np-1" type="password" value={pw} onChange={e => { setPw(e.target.value); setError(null) }} autoComplete="new-password" className="bg-slate-950 border-slate-700 text-white" autoFocus />
            </div>
            <PasswordChecklist password={pw} email={email} />
            <div className="space-y-2">
              <Label htmlFor="np-2" className="text-slate-300">Confirm new password</Label>
              <Input id="np-2" type="password" value={confirm} onChange={e => { setConfirm(e.target.value); setError(null) }} autoComplete="new-password" className="bg-slate-950 border-slate-700 text-white" />
            </div>
            {error && <div role="alert" className="text-sm px-3 py-2 rounded bg-red-900/30 text-red-400 border border-red-800">{error}</div>}
            <Button type="submit" disabled={busy} className="w-full bg-amber-600 hover:bg-amber-700 text-white">
              {busy ? <span className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Saving</span> : 'Save new password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
