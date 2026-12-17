import type { User } from '../store'

/** Mock "backend" — accounts persisted in localStorage. */
type Account = { password?: string; user?: User }
const KEY = 'creators-app-accounts-v1'

const seed: Record<string, Account> = {
  'aanya@example.com': {
    password: 'Password@123',
    user: { email: 'aanya@example.com', firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya' },
  },
}

function all(): Record<string, Account> {
  try {
    return { ...seed, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { ...seed }
  }
}

export const accounts = {
  exists: (id: string) => !!all()[id.toLowerCase()],
  get: (id: string) => all()[id.toLowerCase()],
  save: (id: string, acc: Account) => {
    const cur = JSON.parse(localStorage.getItem(KEY) || '{}')
    cur[id.toLowerCase()] = { ...cur[id.toLowerCase()], ...acc }
    localStorage.setItem(KEY, JSON.stringify(cur))
  },
}

export const TAKEN_USERNAMES = ['aanya', 'admin', 'creator', 'creators', 'test']

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isStrong = (v: string) => v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v) && /[^a-z0-9]/i.test(v)
export const phoneDigits = (v: string) => {
  const d = v.replace(/\D/g, '')
  return d.length > 10 && d.startsWith('91') ? d.slice(2) : d
}
/** Reads what's in the (formatted) phone box back into up to 10 local digits. */
export const phoneFromInput = (v: string) => {
  const t = v.trim()
  const body = t.startsWith('+91') ? t.slice(3) : t
  const d = body.replace(/\D/g, '')
  return (d.length > 10 && d.startsWith('91') ? d.slice(2) : d).slice(0, 10)
}
export const formatPhone = (v: string) => {
  const d = phoneDigits(v).slice(0, 10)
  return d.length > 5 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : d ? `+91 ${d}` : ''
}
