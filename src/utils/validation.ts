// Sign-up checks shared by the sign-up form, the profile menu and the reset-password screen.

const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/

export function normalizeEmail(v: string): string { return v.trim().toLowerCase() }

/** Returns an error message, or null when the address looks valid. */
export function emailError(raw: string): string | null {
  const v = raw.trim()
  if (!v) return 'Enter your email address.'
  if (/\s/.test(v)) return 'Email addresses cannot contain spaces.'
  if (!v.includes('@')) return 'Email addresses need an @, like name@example.com.'
  if (v.length > 254 || v.includes('..') || v.startsWith('.') || v.split('@')[0].endsWith('.')) return 'That email address does not look right.'
  if (!EMAIL_RE.test(v)) return 'Enter a full email address, like name@example.com.'
  return null
}

const COMMON_DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gnail.com': 'gmail.com', 'gmaill.com': 'gmail.com',
  'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'iclod.com': 'icloud.com', 'icloud.con': 'icloud.com',
}
/** A likely correction for a mistyped well-known domain, or null. */
export function emailSuggestion(raw: string): string | null {
  const v = raw.trim().toLowerCase()
  const at = v.lastIndexOf('@')
  if (at < 1) return null
  const fix = COMMON_DOMAIN_TYPOS[v.slice(at + 1)]
  return fix ? `${v.slice(0, at)}@${fix}` : null
}

// ── Passwords ────────────────────────────────────────────────────────────────
export const MIN_PASSWORD_LENGTH = 10

export interface PasswordRule { id: string; label: string; ok: boolean }

const COMMON = new Set([
  'password', 'password1', 'password12', 'password123', 'passw0rd', 'qwerty', 'qwerty123', 'qwertyuiop', '123456', '1234567', '12345678', '123456789', '1234567890',
  'iloveyou', 'letmein', 'welcome', 'welcome1', 'admin', 'admin123', 'abc123', 'monkey', 'dragon', 'football', 'baseball', 'trustno1', 'sunshine', 'princess',
  'rifle', 'hunting', 'shooting', 'remington', 'winchester', 'creedmoor', 'precision', 'nodeapp', 'node1234',
])

/** The rules a new password has to meet, each marked as met or not. */
export function passwordRules(pw: string, ctx: { email?: string; name?: string } = {}): PasswordRule[] {
  const lower = pw.toLowerCase()
  const local = (ctx.email || '').split('@')[0].toLowerCase()
  const name = (ctx.name || '').trim().toLowerCase()
  const personal = (local.length >= 4 && lower.includes(local)) || (name.length >= 4 && lower.includes(name))
  const stripped = lower.replace(/[^a-z]/g, '')
  const common = COMMON.has(lower) || (stripped.length >= 5 && COMMON.has(stripped)) || /^(.)\1+$/.test(pw)
  return [
    { id: 'len', label: `At least ${MIN_PASSWORD_LENGTH} characters`, ok: pw.length >= MIN_PASSWORD_LENGTH },
    { id: 'lower', label: 'A lowercase letter', ok: /[a-z]/.test(pw) },
    { id: 'upper', label: 'An uppercase letter', ok: /[A-Z]/.test(pw) },
    { id: 'digit', label: 'A number', ok: /\d/.test(pw) },
    { id: 'symbol', label: 'A symbol, like ! ? # $', ok: /[^A-Za-z0-9\s]/.test(pw) },
    { id: 'common', label: 'Not a common password', ok: pw.length > 0 && !common },
    { id: 'personal', label: 'Does not contain your name or email', ok: pw.length > 0 && !personal },
  ]
}

/** First problem with a password, as a sentence, or null when it passes every rule. */
export function passwordError(pw: string, ctx: { email?: string; name?: string } = {}): string | null {
  if (!pw) return 'Enter a password.'
  const bad = passwordRules(pw, ctx).find(r => !r.ok)
  if (!bad) return null
  switch (bad.id) {
    case 'len': return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
    case 'lower': return 'Add a lowercase letter.'
    case 'upper': return 'Add an uppercase letter.'
    case 'digit': return 'Add a number.'
    case 'symbol': return 'Add a symbol, like ! ? # $.'
    case 'common': return 'That password is too common. Choose something less guessable.'
    default: return 'Do not use your name or email in your password.'
  }
}

/** 0 to 4, for a strength bar. Length counts for the most. */
export function passwordScore(pw: string, ctx: { email?: string; name?: string } = {}): number {
  if (!pw) return 0
  const rules = passwordRules(pw, ctx)
  if (rules.some(r => (r.id === 'common' || r.id === 'personal') && !r.ok)) return 1
  const classes = ['lower', 'upper', 'digit', 'symbol'].filter(id => rules.find(r => r.id === id)?.ok).length
  const lenPts = pw.length >= 16 ? 2 : pw.length >= MIN_PASSWORD_LENGTH ? 1 : 0
  const total = classes + lenPts
  return total <= 2 ? 1 : total <= 3 ? 2 : total <= 5 ? 3 : 4
}
