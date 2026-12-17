import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Mail, Smartphone } from 'lucide-react'
import { AppleIcon, ErrorText, GoogleIcon, Spinner } from '../components/ui'
import { useStore } from '../store'
import { accounts, formatPhone, isEmail, isStrong, phoneDigits, phoneFromInput } from './accounts'
import ProfileStep from './ProfileStep'

type Step = 'start' | 'password' | 'create' | 'reset' | 'inbox' | 'otp' | 'profile'

function Shell({ children, wide = false, onClose }: { children: ReactNode; wide?: boolean; onClose?: () => void }) {
  useEffect(() => {
    if (!onClose) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-40 overflow-y-auto">
      <div className="absolute inset-0 animate-fade bg-white/30" />
      <div className="relative flex min-h-full items-center justify-center p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.() }}>
        <div className={`w-full animate-rise rounded-2xl border border-black/[0.06] bg-white shadow-card ${wide ? 'max-w-[440px]' : 'max-w-[440px]'}`}>{children}</div>
      </div>
    </div>,
    document.body,
  )
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Back" className="-ml-1 mb-5 rounded p-1 text-[#71717A] hover:text-ink">
      <ArrowLeft size={16} />
    </button>
  )
}

function IdentityPill({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="flex h-11 items-center justify-between rounded-lg bg-chip px-3.5 text-[14px]">
      <span className="truncate text-[#3F3F46]">{value}</span>
      <button type="button" onClick={onEdit} className="text-[13px] font-semibold text-ink hover:underline">Edit</button>
    </div>
  )
}

function PasswordInput({ value, onChange, placeholder, error, autoFocus }: { value: string; onChange: (v: string) => void; placeholder: string; error?: boolean; autoFocus?: boolean }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        autoFocus={autoFocus}
        type={show ? 'text' : 'password'}
        className={`input pr-11 ${error ? 'input-error' : ''}`}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="current-password"
      />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52525B] hover:text-ink">
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  )
}

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const nav = useNavigate()
  const { setUser } = useStore()
  const [step, setStep] = useState<Step>('start')
  const [mode, setMode] = useState<'email' | 'phone'>('email')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => setError(''), [step, mode])

  const fake = (ms = 600) => new Promise((r) => setTimeout(r, ms))

  const finishLogin = (id: string) => {
    const acc = accounts.get(id)
    if (acc?.user) {
      setUser(acc.user)
      nav('/bookings')
    } else setStep('profile')
  }

  const submitStart = async (e: FormEvent) => {
    e.preventDefault()
    if (mode === 'email') {
      if (!isEmail(email)) return setError('Please enter a valid email address.')
      setLoading(true); await fake(); setLoading(false)
      setPw('')
      setStep(accounts.exists(email) ? 'password' : 'create')
    } else {
      if (phoneDigits(phone).length !== 10) return setError('Please enter a valid 10-digit mobile number.')
      setLoading(true); await fake(); setLoading(false)
      setStep('otp')
    }
  }

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true); await fake(); setLoading(false)
    if (accounts.get(email)?.password !== pw) return setError('Incorrect password. Try again or reset it.')
    finishLogin(email)
  }

  const submitCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (!isStrong(pw)) return setError('Password must be 8+ characters and include a letter, a number, and a symbol')
    setLoading(true); await fake(); setLoading(false)
    accounts.save(email, { password: pw })
    setStep('profile')
  }

  const social = async (provider: 'google' | 'apple') => {
    const id = provider === 'google' ? 'aanya.google@example.com' : 'aanya.apple@privaterelay.appleid.com'
    setEmail(id)
    setLoading(true); await fake(700); setLoading(false)
    finishLogin(id)
  }

  const id = mode === 'email' ? email : formatPhone(phone)

  if (step === 'profile') {
    return (
      <ProfileStep
        identity={{ email: mode === 'email' ? email : undefined, phone: mode === 'phone' ? formatPhone(phone) : undefined }}
        onDone={(user) => {
          accounts.save(mode === 'email' ? email : phoneDigits(phone), { user })
          setUser(user)
          nav('/onboarding/website')
        }}
      />
    )
  }

  return (
    <Shell onClose={onClose}>
      {step === 'start' && (
        <form onSubmit={submitStart} noValidate>
          <div className="px-8 pb-7 pt-8">
            <div className="mx-auto h-14 w-14 rounded-full bg-[repeating-conic-gradient(#E4E4E7_0_25%,#F4F4F5_0_50%)] [background-size:8px_8px]" />
            <h2 className="mt-5 text-center text-[18px] font-semibold tracking-tight">Welcome to Creators.app</h2>
            <p className="mt-1.5 text-center text-[14px] text-[#52525B]">Please sign in or sign up below.</p>

            <div className="mt-7 flex items-center justify-between">
              <label htmlFor="id" className="label">{mode === 'email' ? 'Email' : 'Mobile number'}</label>
              <button type="button" onClick={() => setMode(mode === 'email' ? 'phone' : 'email')} className="flex items-center gap-1.5 text-[13px] font-medium text-[#3F3F46] hover:text-ink">
                {mode === 'email' ? <Smartphone size={14} /> : <Mail size={14} />}
                {mode === 'email' ? 'Use Mobile Number' : 'Use Email'}
              </button>
            </div>
            <div className="mt-2.5">
              {mode === 'email' ? (
                <input key="email" id="id" autoFocus type="email" className={`input ${error ? 'input-error' : ''}`} placeholder="you@email.com" value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} autoComplete="email" />
              ) : (
                <input key="phone" id="id" autoFocus inputMode="tel" className={`input ${error ? 'input-error' : ''}`} placeholder="+91 00000 00000" value={formatPhone(phone)} onChange={(e) => { setPhone(phoneFromInput(e.target.value)); setError('') }} autoComplete="tel" />
              )}
              {error && <ErrorText>{error}</ErrorText>}
            </div>
            <button type="submit" className="btn-primary mt-5 w-full" disabled={loading || (mode === 'email' ? !email.trim() : !phoneDigits(phone))}>
              {loading ? <Spinner /> : mode === 'email' ? 'Continue with Email' : 'Send Code'}
            </button>
          </div>
          {mode === 'email' && (
            <div className="space-y-3 border-t border-line px-8 pb-8 pt-6">
              <button type="button" onClick={() => social('google')} className="btn h-10 w-full border border-line bg-[#FAFAFA] text-[13px] hover:bg-zinc-100"><GoogleIcon /> Sign in with Google</button>
              <button type="button" onClick={() => social('apple')} className="btn h-10 w-full border border-line bg-[#FAFAFA] text-[13px] hover:bg-zinc-100"><AppleIcon /> Sign in with Apple</button>
            </div>
          )}
        </form>
      )}

      {step === 'password' && (
        <form onSubmit={submitPassword} className="p-8" noValidate>
          <BackBtn onClick={() => setStep('start')} />
          <IdentityPill value={email} onEdit={() => setStep('start')} />
          <h2 className="mt-6 text-[15px] font-medium">Enter your password</h2>
          <p className="mt-1 text-[13px] text-[#52525B]">Welcome back! Enter your password to continue.</p>
          <div className="mt-5">
            <PasswordInput autoFocus value={pw} onChange={(v) => { setPw(v); setError('') }} placeholder="Enter your password" error={!!error} />
            {error && <ErrorText>{error}</ErrorText>}
          </div>
          <div className="mt-3 text-right">
            <button type="button" onClick={() => setStep('reset')} className="text-[13px] font-semibold text-ink hover:underline">Forgot password?</button>
          </div>
          <button type="submit" className="btn-primary mt-5 w-full" disabled={!pw || loading}>{loading ? <Spinner /> : 'Log In'}</button>
        </form>
      )}

      {step === 'create' && (
        <form onSubmit={submitCreate} className="p-8" noValidate>
          <BackBtn onClick={() => setStep('start')} />
          <IdentityPill value={email} onEdit={() => setStep('start')} />
          <h2 className="mt-6 text-[15px] font-medium">Create a password</h2>
          <p className="mt-1 text-[13px] text-[#52525B]">You’re creating a new Creators.app account.</p>
          <div className="mt-5">
            <PasswordInput autoFocus value={pw} onChange={(v) => { setPw(v); setError('') }} placeholder="Create a password" error={!!error} />
            {error ? <ErrorText>{error}</ErrorText> : <p className="mt-2 text-[12px] text-[#71717A]">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
          </div>
          <button type="submit" className="btn-primary mt-6 w-full" disabled={!pw || loading}>{loading ? <Spinner /> : 'Create Account'}</button>
        </form>
      )}

      {step === 'reset' && (
        <form className="p-8" onSubmit={async (e) => { e.preventDefault(); setLoading(true); await fake(); setLoading(false); setStep('inbox') }}>
          <BackBtn onClick={() => setStep('password')} />
          <IdentityPill value={email} onEdit={() => setStep('start')} />
          <h2 className="mt-6 text-[15px] font-medium">Reset your password</h2>
          <p className="mt-1 text-[13px] text-[#52525B]">We’ll send a reset link to the email above.</p>
          <button type="submit" className="btn-primary mt-6 w-full" disabled={loading}>{loading ? <Spinner /> : 'Send Reset Link'}</button>
        </form>
      )}

      {step === 'inbox' && <InboxStep email={email} onBack={() => setStep('password')} onEdit={() => setStep('start')} />}

      {step === 'otp' && (
        <OtpStep
          phone={id}
          onBack={() => setStep('start')}
          onVerified={() => finishLogin(phoneDigits(phone))}
        />
      )}

    </Shell>
  )
}

function InboxStep({ email, onBack, onEdit }: { email: string; onBack: () => void; onEdit: () => void }) {
  const [sent, setSent] = useState(false)
  return (
    <div className="p-8">
      <BackBtn onClick={onBack} />
      <IdentityPill value={email} onEdit={onEdit} />
      <h2 className="mt-6 text-[15px] font-medium">Check your inbox</h2>
      <p className="mt-1 text-[13px] text-[#52525B]">We’ve sent a password reset link to {email}.</p>
      <button onClick={onBack} className="btn-primary mt-6 w-full">Back to Log In</button>
      <p className="mt-4 text-[12px] text-[#71717A]">
        {sent ? 'Link sent again — check your spam folder too.' : <>Didn’t get it? <button onClick={() => setSent(true)} className="font-medium text-ink hover:underline">Resend link</button></>}
      </p>
    </div>
  )
}

function OtpStep({ phone, onBack, onVerified }: { phone: string; onBack: () => void; onVerified: () => void }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [error, setError] = useState('')
  const [left, setLeft] = useState(30)
  const [loading, setLoading] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  useEffect(() => refs.current[0]?.focus(), [])

  const set = (i: number, v: string) => {
    const clean = v.replace(/\D/g, '')
    setError('')
    if (clean.length > 1) {
      const next = [...digits]
      clean.slice(0, 6 - i).split('').forEach((c, k) => (next[i + k] = c))
      setDigits(next)
      refs.current[Math.min(5, i + clean.length)]?.focus()
      return
    }
    const next = [...digits]
    next[i] = clean
    setDigits(next)
    if (clean && i < 5) refs.current[i + 1]?.focus()
  }

  const code = digits.join('')
  const verify = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    setLoading(false)
    if (code === '000000') return setError('That code didn’t match. Try again.')
    onVerified()
  }

  return (
    <form onSubmit={verify} className="p-8">
      <BackBtn onClick={onBack} />
      <h2 className="text-[15px] font-medium">Enter verification code</h2>
      <p className="mt-1 text-[13px] text-[#52525B]">We sent a 6-digit code to {phone}.</p>
      <div className="mt-6 flex justify-between gap-2">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el }}
            value={d}
            inputMode="numeric"
            aria-label={`Digit ${i + 1}`}
            maxLength={6}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus() }}
            className={`h-12 w-12 rounded-lg border text-center text-[16px] font-medium outline-none transition focus:border-ink/60 focus:ring-4 focus:ring-ink/5 ${error ? 'border-red-400 text-red-600' : 'border-line'}`}
          />
        ))}
      </div>
      {error && <ErrorText>{error}</ErrorText>}
      <p className="mt-5 text-center text-[12px] text-[#71717A]">
        Didn’t get a code?{' '}
        {left > 0 ? <span className="font-medium text-ink">Resend in 00:{String(left).padStart(2, '0')}</span> : <button type="button" onClick={() => setLeft(30)} className="font-medium text-ink hover:underline">Resend code</button>}
      </p>
      <button type="submit" className="btn-primary mt-5 w-full" disabled={code.length < 6 || loading}>{loading ? <Spinner /> : 'Verify'}</button>
    </form>
  )
}

export { Shell }
