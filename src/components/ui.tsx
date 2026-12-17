import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, CheckCircle2, X } from 'lucide-react'
import { useStore } from '../store'

export function GoogleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export function AppleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.37 12.78c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.28-1.6 2.78-.41 6.89 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.65zM14.1 6.03c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.75-.95 2.79 1.01.08 2.04-.51 2.67-1.27z" />
    </svg>
  )
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p className="err" role="alert">
      <AlertTriangle size={13} strokeWidth={2} /> {children}
    </p>
  )
}

export function Modal({ open, onClose, children, className = '', z = 50 }: { open: boolean; onClose?: () => void; children: ReactNode; className?: string; z?: number }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 flex items-center justify-center p-4" style={{ zIndex: z }}>
      <div className="absolute inset-0 animate-fade bg-black/40" onClick={onClose} />
      <div role="dialog" aria-modal className={`relative animate-rise rounded-2xl bg-white shadow-pop ${className}`}>{children}</div>
    </div>,
    document.body,
  )
}

export function Toasts() {
  const { toasts, dismissToast } = useStore()
  return createPortal(
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[80] flex w-full max-w-lg -translate-x-1/2 flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex animate-rise items-center gap-3 rounded-xl bg-[#16A34A] px-4 py-2.5 text-[13px] font-medium text-white shadow-pop">
          <CheckCircle2 size={16} />
          <span>{t.text}</span>
          {t.action && (
            <button className="ml-1 font-semibold underline-offset-2 hover:underline" onClick={() => { t.action!.run(); dismissToast(t.id) }}>
              {t.action.label}
            </button>
          )}
          <button aria-label="Dismiss" onClick={() => dismissToast(t.id)} className="opacity-70 hover:opacity-100"><X size={14} /></button>
        </div>
      ))}
    </div>,
    document.body,
  )
}

export function Avatar({ name, src, size = 32, dark = false, two = false }: { name: string; src?: string; size?: number; dark?: boolean; two?: boolean }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, two ? 2 : 1).join('').toUpperCase()
  if (src) return <img src={src} alt={name} style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
  return (
    <span
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${dark ? 'bg-ink text-white' : 'bg-zinc-100 text-zinc-600'}`}
    >
      {initials}
    </span>
  )
}

export function Spinner({ className = '' }: { className?: string }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} />
}
