import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

/* ---------- Types ---------- */
export type User = {
  email?: string
  phone?: string
  firstName: string
  lastName: string
  username: string
  photo?: string
}

export type Range = { start: string; end: string }
export type DayKey = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
export const DAYS: DayKey[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export type Availability = {
  timezone: string
  days: Record<DayKey, { on: boolean; ranges: Range[] }>
  unavailable: { id: string; label: string; from: string; to: string }[]
  rules: { breakBetween: string; notice: string; bookUpTo: string }
  pricing: { video: { on: boolean; minutes: number; price: number }; voice: { on: boolean; minutes: number; price: number } }
}

export type CallRequest = {
  id: string
  kind: 'fan' | 'brand'
  name: string
  handle: string
  meta: string
  type: 'Video' | 'Voice'
  minutes: number
  date: string
  time: string
  price: number
  respondIn: string
  message: string
  conflict?: boolean
  fanSince?: string
  avatar?: string
}

export type Upcoming = {
  id: string
  name: string
  day: string
  date: number
  type: 'Video' | 'Voice'
  minutes: number
  time: string
  price: number
  startsAt?: number // epoch ms (used for the live "next call")
}

export type Toast = { id: number; text: string; action?: { label: string; run: () => void } }

/* ---------- Defaults ---------- */
export const defaultAvailability: Availability = {
  timezone: 'Asia/Kolkata (IST)',
  days: {
    Monday: { on: true, ranges: [{ start: '10:00 AM', end: '1:00 PM' }, { start: '3:00 PM', end: '6:00 PM' }] },
    Tuesday: { on: true, ranges: [{ start: '10:00 AM', end: '1:00 PM' }, { start: '2:00 PM', end: '6:00 PM' }] },
    Wednesday: { on: true, ranges: [{ start: '10:00 AM', end: '6:00 PM' }] },
    Thursday: { on: true, ranges: [{ start: '11:00 AM', end: '1:00 PM' }, { start: '2:00 PM', end: '6:00 PM' }] },
    Friday: { on: true, ranges: [{ start: '10:00 AM', end: '4:00 PM' }] },
    Saturday: { on: true, ranges: [{ start: '11:00 AM', end: '2:00 PM' }] },
    Sunday: { on: false, ranges: [] },
  },
  unavailable: [{ id: 'u1', label: 'Travelling', from: '2026-10-15', to: '2026-10-18' }],
  rules: { breakBetween: '15 min', notice: '24 hours', bookUpTo: '30 days ahead' },
  pricing: { video: { on: true, minutes: 30, price: 1500 }, voice: { on: true, minutes: 15, price: 800 } },
}

const seedRequests: CallRequest[] = [
  {
    id: 'r1', kind: 'fan', name: 'Priya Sharma', handle: '@priya.wellness', meta: 'First-time booking', type: 'Video', minutes: 30,
    date: 'Thu, Oct 8', time: '4:00 – 4:30 PM', price: 1500, respondIn: '22h', conflict: true, fanSince: 'Aug 2026',
    message: 'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
  },
  {
    id: 'r2', kind: 'fan', name: 'Rohan Mehta', handle: '@rohan.lifts', meta: 'Booked 2 calls before', type: 'Voice', minutes: 15,
    date: 'Fri, Oct 9', time: '11:00 – 11:15 AM', price: 800, respondIn: '40h', fanSince: 'Mar 2026',
    message: 'Quick fitness Q&A, following up on your last reel.',
  },
  {
    id: 'r3', kind: 'brand', name: 'Lenskart', handle: 'Marketing team', meta: 'Collab call · via AI agent', type: 'Video', minutes: 30,
    date: 'Mon, Oct 12', time: '2:00 – 2:30 PM', price: 0, respondIn: '30h',
    message: 'Wants to discuss a 3-reel eyewear campaign for the festive season. Budget ₹60k–₹80k, timeline 2 weeks.',
  },
]

const seedUpcoming = (): Upcoming[] => [
  { id: 'c1', name: 'Kabir Singh', day: 'TODAY', date: new Date().getDate(), type: 'Video', minutes: 30, time: '', price: 1500, startsAt: Date.now() + (10 * 60 + 25) * 1000 },
  { id: 'c2', name: 'Ananya Rao', day: 'WED', date: 7, type: 'Voice', minutes: 15, time: '6:00 – 6:15 PM', price: 800 },
  { id: 'c3', name: 'Meera Iyer', day: 'SAT', date: 10, type: 'Video', minutes: 30, time: '12:00 – 12:30 PM', price: 1500 },
]

/* ---------- Store ---------- */
type State = {
  user: User | null
  bookingsSetup: boolean
  availability: Availability
  requests: CallRequest[]
  upcoming: Upcoming[]
}

type Ctx = State & {
  setUser: (u: User | null) => void
  setBookingsSetup: (v: boolean) => void
  setAvailability: (a: Availability) => void
  setRequests: (fn: (r: CallRequest[]) => CallRequest[]) => void
  setUpcoming: (fn: (r: Upcoming[]) => Upcoming[]) => void
  toasts: Toast[]
  toast: (text: string, action?: Toast['action']) => void
  dismissToast: (id: number) => void
  now: number
  logout: () => void
}

const KEY = 'creators-app-state-v1'
const StoreCtx = createContext<Ctx | null>(null)

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      // keep the live demo call fresh on every visit
      s.upcoming = s.upcoming.map((u) => (u.id === 'c1' ? { ...u, startsAt: seedUpcoming()[0].startsAt } : u))
      return s
    }
  } catch { /* ignore */ }
  return { user: null, bookingsSetup: false, availability: defaultAvailability, requests: seedRequests, upcoming: seedUpcoming() }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [now, setNow] = useState(Date.now())
  const tid = useRef(0)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* quota */ }
  }, [state])

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const toast = useCallback((text: string, action?: Toast['action']) => {
    const id = ++tid.current
    setToasts((t) => [...t, { id, text, action }])
    setTimeout(() => dismissToast(id), 4500)
  }, [dismissToast])

  const value = useMemo<Ctx>(() => ({
    ...state,
    setUser: (user) => setState((s) => ({ ...s, user })),
    setBookingsSetup: (bookingsSetup) => setState((s) => ({ ...s, bookingsSetup })),
    setAvailability: (availability) => setState((s) => ({ ...s, availability })),
    setRequests: (fn) => setState((s) => ({ ...s, requests: fn(s.requests) })),
    setUpcoming: (fn) => setState((s) => ({ ...s, upcoming: fn(s.upcoming) })),
    toasts, toast, dismissToast, now,
    logout: () => {
      localStorage.removeItem(KEY)
      setState({ user: null, bookingsSetup: false, availability: defaultAvailability, requests: seedRequests, upcoming: seedUpcoming() })
    },
  }), [state, toasts, toast, dismissToast, now])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const c = useContext(StoreCtx)
  if (!c) throw new Error('useStore outside provider')
  return c
}

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

export function fmtClock(ms: number) {
  return new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
