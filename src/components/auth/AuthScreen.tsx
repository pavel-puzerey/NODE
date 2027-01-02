import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { PasswordChecklist } from './PasswordChecklist'
import { emailError, emailSuggestion, normalizeEmail, passwordError } from '../../utils/validation'

type Mode = 'login' | 'signup' | 'forgot'

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null)

  const [confirm, setConfirm] = useState('')
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean; confirm?: boolean }>({})

  const emailErr = emailError(email)
  const suggestion = mode === 'signup' ? emailSuggestion(email) : null
  const pwErr = mode === 'signup' ? passwordError(password, { email, name: username }) : (password ? null : 'Enter your password.')
  const confirmErr = mode === 'signup' && password !== confirm ? 'The two passwords do not match.' : null
  const showEmailErr = (touched.email || message?.type === 'error') && emailErr
  const showPwErr = touched.password && pwErr && mode === 'login'
  const showConfirmErr = touched.confirm && confirmErr

  const handleLogin = async () => {
    setLoading(true)
    setMessage(null)
    const { error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password })
    if (error) setMessage({ text: error.message, type: 'error' })
    setLoading(false)
  }

  const handleSignup = async () => {
    if (!username.trim()) {
      setMessage({ text: 'Please enter a display name.', type: 'error' })
      return
    }
    if (pwErr) { setMessage({ text: pwErr, type: 'error' }); return }
    if (confirmErr) { setMessage({ text: confirmErr, type: 'error' }); return }
    setLoading(true)
    setMessage(null)
    const { data, error } = await supabase.auth.signUp({ email: normalizeEmail(email), password })
    if (error) {
      setMessage({ text: error.message, type: 'error' })
    } else if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      // Supabase returns a user with no identities when the address is already registered
      setMessage({ text: 'An account with this email already exists. Sign in, or use "Forgot password?" to reset it.', type: 'error' })
    } else if (data.user) {
      await supabase.from('profiles').update({ username: username.trim() }).eq('id', data.user.id)
      setMessage({ text: 'Account created! Check your email to confirm your address, then sign in.', type: 'success' })
      setPassword(''); setConfirm(''); setTouched({})
      setMode('login')
    }
    setLoading(false)
  }

  const handleForgot = async () => {
    setLoading(true)
    setMessage(null)
    const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), {
      redirectTo: window.location.origin,
    })
    if (error) setMessage({ text: error.message, type: 'error' })
    else setMessage({ text: 'If that address has an account, a reset email is on its way. Check your inbox.', type: 'success' })
    setLoading(false)
  }

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    setTouched({ email: true, password: true, confirm: true })
    if (emailErr) { setMessage({ text: emailErr, type: 'error' }); return }
    if (mode === 'login') {
      if (pwErr) { setMessage({ text: pwErr, type: 'error' }); return }
      handleLogin()
    } else if (mode === 'signup') handleSignup()
    else handleForgot()
  }

  const switchMode = (m: Mode) => { setMode(m); setMessage(null); setTouched({}); setConfirm('') }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-7">
        {/* Banner */}
        <div className="flex flex-col items-center gap-3">
          <img
            src="/node-banner.jpg"
            alt="NODE"
            className="node-banner-dark w-full max-h-40 object-contain rounded-xl opacity-90"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <img
            src="/node-banner-light.png"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="node-banner-light w-full max-h-40 object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <p style={{ fontFamily: 'Oswald, sans-serif' }} className="text-2xl tracking-widest uppercase font-semibold text-center">
            <span style={{ color: '#f59e0b' }}>N</span><span style={{ color: 'white' }}>otes </span>
            <span style={{ color: '#f59e0b' }}>O</span><span style={{ color: 'white' }}>n </span>
            <span style={{ color: '#f59e0b' }}>D</span><span style={{ color: 'white' }}>ata & </span>
            <span style={{ color: '#f59e0b' }}>E</span><span style={{ color: 'white' }}>quipment</span>
          </p>
          <p className="text-xs text-slate-500 tracking-wide text-center">Precision rifle data, loads and equipment in one place.</p>
        </div>

        <Card className="bg-slate-900 border-slate-800 shadow-2xl shadow-black/50">
          <CardHeader>
            <CardTitle className="text-white text-xl">
              {mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Reset password'}
            </CardTitle>
            <CardDescription className="text-slate-400">
              {mode === 'login' ? 'Enter your credentials to access NODE' :
               mode === 'signup' ? 'Create your NODE account' :
               'Enter your email to receive a reset link'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-2">
                <Label htmlFor="auth-name" className="text-slate-300">Display Name</Label>
                <Input
                  id="auth-name"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white"
                  placeholder="e.g. Pavel"
                  autoComplete="off"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="auth-email" className="text-slate-300">Email</Label>
              <Input
                id="auth-email"
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); if (message?.type === 'error') setMessage(null) }}
                onBlur={() => setTouched(t => ({ ...t, email: true }))}
                className="bg-slate-950 border-slate-700 text-white"
                placeholder="you@example.com"
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={!!showEmailErr}
                aria-describedby={showEmailErr ? 'auth-email-err' : undefined}
              />
              {showEmailErr && <p id="auth-email-err" className="text-xs text-red-400">{emailErr}</p>}
              {!showEmailErr && suggestion && (
                <p className="text-xs text-amber-400">
                  Did you mean <button type="button" className="underline" onClick={() => setEmail(suggestion)}>{suggestion}</button>?
                </p>
              )}
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-2">
                <Label htmlFor="auth-password" className="text-slate-300">Password</Label>
                <div className="relative">
                  <Input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); if (message?.type === 'error') setMessage(null) }}
                    onBlur={() => setTouched(t => ({ ...t, password: true }))}
                    className="bg-slate-950 border-slate-700 text-white pr-10"
                    placeholder="••••••••"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    aria-invalid={!!showPwErr}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {showPwErr && <p className="text-xs text-red-400">{pwErr}</p>}
              </div>
            )}

            {mode === 'signup' && (
              <>
                <PasswordChecklist password={password} email={email} name={username} />
                <div className="space-y-2">
                  <Label htmlFor="auth-confirm" className="text-slate-300">Confirm password</Label>
                  <Input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    onBlur={() => setTouched(t => ({ ...t, confirm: true }))}
                    className="bg-slate-950 border-slate-700 text-white"
                    autoComplete="new-password"
                    aria-invalid={!!showConfirmErr}
                  />
                  {showConfirmErr && <p className="text-xs text-red-400">{confirmErr}</p>}
                </div>
              </>
            )}

            {message && (
              <div role={message.type === 'error' ? 'alert' : 'status'} className={`text-sm px-3 py-2 rounded ${
                message.type === 'error'
                  ? 'bg-red-900/30 text-red-400 border border-red-800'
                  : 'bg-emerald-900/30 text-emerald-400 border border-emerald-800'
              }`}>
                {message.text}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white"
            >
              {loading ? <span className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Please wait</span> :
               mode === 'login' ? 'Sign in' :
               mode === 'signup' ? 'Create account' : 'Send reset email'}
            </Button>
            </form>

            <div className="flex flex-col gap-2 pt-4 text-sm text-center">
              {mode === 'login' && (
                <>
                  <button type="button" onClick={() => switchMode('forgot')} className="text-slate-400 hover:text-amber-400 transition-colors">
                    Forgot password?
                  </button>
                  <button type="button" onClick={() => switchMode('signup')} className="text-slate-400 hover:text-amber-400 transition-colors">
                    Don't have an account? Sign up
                  </button>
                </>
              )}
              {mode === 'signup' && (
                <button type="button" onClick={() => switchMode('login')} className="text-slate-400 hover:text-amber-400 transition-colors">
                  Already have an account? Sign in
                </button>
              )}
              {mode === 'forgot' && (
                <button type="button" onClick={() => switchMode('login')} className="text-slate-400 hover:text-amber-400 transition-colors">
                  Back to sign in
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
