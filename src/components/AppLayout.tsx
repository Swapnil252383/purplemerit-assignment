import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3, BookOpen, CalendarDays, ChevronDown, ChevronRight, ChevronUp, Gem, Home, LogOut, Menu, MessageCircle,
  Mic, MicOff, PhoneOff, Video, VideoOff, Wallet, X, Zap, CalendarClock,
} from 'lucide-react'
import { Avatar, Modal } from './ui'
import { useStore } from '../store'

const NAV = [
  { group: 'Overview', items: [
    { to: '/home', label: 'Home', icon: Home },
    { to: '/bookings', label: 'Bookings', icon: CalendarDays },
    { to: '/messages', label: 'Messages', icon: MessageCircle },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  ] },
  { group: 'Main', items: [
    { to: '/brands', label: 'Brands & Work', icon: Gem, badge: 3 },
    { to: '/dm-automation', label: 'DM Automation', icon: Zap },
    { to: '/scheduling', label: 'Scheduling Posts', icon: CalendarClock },
  ] },
  { group: 'More', items: [
    { to: '/wallet', label: 'Wallet & Earnings', icon: Wallet },
    { to: '/learn', label: 'Learn & Earn', icon: BookOpen },
  ] },
]

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useStore()
  const nav = useNavigate()
  const [menu, setMenu] = useState(false)
  const name = user ? `${user.firstName} ${user.lastName}` : 'Karina Dang'
  const initials = user ? (user.firstName[0] + user.lastName[0]).toUpperCase() : 'AK'
  return (
    <aside className="flex h-full w-[240px] flex-col border-r border-line bg-[#FAFAFA] px-4 py-5">
      <div className="flex items-center gap-2.5 px-1">
        <span className="h-6 w-6 rounded-md bg-ink" />
        <span className="text-[15px] font-semibold tracking-tight">Creators.app</span>
      </div>
      <p className="mt-6 px-1 text-[10.5px] font-medium uppercase tracking-wider text-[#71717A]">Your website</p>
      <button onClick={() => { nav('/onboarding/website'); onNavigate?.() }} className="mt-2 flex items-center gap-2.5 rounded-xl border border-line bg-white px-2.5 py-2 text-left shadow-sm hover:bg-zinc-50">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[10px] font-semibold text-white">{initials}</span>
        <span className="flex-1 truncate text-[12.5px]">creators.app/{user?.username ?? 'aanya'}</span>
        <ChevronRight size={14} className="text-[#71717A]" />
      </button>

      <nav className="mt-5 flex-1 space-y-5 overflow-y-auto no-scrollbar">
        {NAV.map((g) => (
          <div key={g.group}>
            <p className="px-1 text-[10.5px] font-medium uppercase tracking-wider text-[#71717A]">{g.group}</p>
            <ul className="mt-1.5 space-y-0.5">
              {g.items.map((it) => (
                <li key={it.to}>
                  <NavLink
                    to={it.to}
                    onClick={onNavigate}
                    className={({ isActive }) => `flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] transition ${isActive ? 'border border-line bg-white font-medium text-ink shadow-sm' : 'border border-transparent text-[#3F3F46] hover:bg-zinc-100'}`}
                  >
                    <it.icon size={15} strokeWidth={1.8} />
                    <span className="flex-1">{it.label}</span>
                    {'badge' in it && it.badge ? <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-semibold text-white">{it.badge}</span> : null}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative mt-4">
        {menu && (
          <div className="absolute bottom-full left-0 right-0 mb-2 animate-rise rounded-xl border border-line bg-white p-1 shadow-pop">
            <button onClick={() => { logout(); nav('/', { replace: true }) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-red-600 hover:bg-red-50"><LogOut size={14} />Log out</button>
          </div>
        )}
        <button onClick={() => setMenu(!menu)} className="flex w-full items-center gap-2.5 rounded-xl border border-line bg-white px-2.5 py-2 text-left hover:bg-zinc-50">
          <Avatar name={name} src={user?.photo} size={30} dark two />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium">{name}</span>
            <span className="block truncate text-[11px] text-[#71717A]">{user?.email ?? user?.phone ?? 'karinadang.design@gmail.com'}</span>
          </span>
          <span className="flex flex-col text-[#71717A]"><ChevronUp size={12} /><ChevronDown size={12} className="-mt-1" /></span>
        </button>
      </div>
    </aside>
  )
}

/** Global "call starting" notifications (any page) + in-app call room. */
function CallNotifier() {
  const { upcoming, now } = useStore()
  const { pathname } = useLocation()
  const [dismissed, setDismissed] = useState<string | null>(null)
  const [snoozeUntil, setSnoozeUntil] = useState(0)
  const [room, setRoom] = useState<string | null>(null)
  const next = upcoming.find((u) => u.startsAt)

  useEffect(() => {
    const open = () => setRoom(next?.name ?? null)
    window.addEventListener('open-call-room', open)
    return () => window.removeEventListener('open-call-room', open)
  }, [next])

  if (!next?.startsAt) return <CallRoom name={room} onClose={() => setRoom(null)} />
  const diff = next.startsAt - now
  const phase = diff > 10 * 60_000 ? 'idle' : diff > 0 ? 'soon' : diff > -next.minutes * 60_000 ? 'live' : 'over'
  const key = `${next.id}-${phase}`
  const show = (phase === 'soon' || phase === 'live') && dismissed !== key && now > snoozeUntil && !pathname.startsWith('/bookings') && !room

  return (
    <>
      {show && (
        <div className="fixed right-6 top-6 z-[70] w-[320px] animate-rise rounded-2xl border border-line bg-white p-4 shadow-pop">
          <div className="flex items-start gap-3">
            <Avatar name={next.name} size={32} />
            <div className="min-w-0 flex-1">
              {phase === 'live' ? (
                <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-red-600"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-600" />Live now</p>
              ) : (
                <p className="text-[10.5px] font-medium uppercase tracking-wide text-[#71717A]">Starts in {Math.ceil(diff / 60_000)} min</p>
              )}
              <p className="mt-0.5 text-[13px] font-semibold leading-snug">{phase === 'live' ? `${next.name.split(' ')[0]} is waiting — your call has started` : `Your call with ${next.name.split(' ')[0]} is coming up`}</p>
              <p className="mt-0.5 text-[11.5px] text-[#71717A]">{next.name} · {next.type} · {next.minutes} min</p>
            </div>
            <button aria-label="Dismiss" onClick={() => setDismissed(key)} className="text-[#A1A1AA] hover:text-ink"><X size={14} /></button>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            {phase === 'live'
              ? <button onClick={() => setDismissed(key)} className="btn h-9 border border-line text-[12.5px] hover:bg-zinc-50">Dismiss</button>
              : <button onClick={() => setSnoozeUntil(Date.now() + 5 * 60_000)} className="btn h-9 border border-line text-[12.5px] hover:bg-zinc-50">Remind me in 5 min</button>}
            <button onClick={() => setRoom(next.name)} className={`btn h-9 text-[12.5px] text-white ${phase === 'live' ? 'bg-[#E5484D] hover:bg-red-600' : 'bg-ink hover:bg-black'}`}><Video size={14} />{phase === 'live' ? 'Join now' : 'Open lobby'}</button>
          </div>
        </div>
      )}
      <CallRoom name={room} onClose={() => setRoom(null)} />
    </>
  )
}

function CallRoom({ name, onClose }: { name: string | null; onClose: () => void }) {
  const { user } = useStore()
  const [mic, setMic] = useState(true)
  const [cam, setCam] = useState(true)
  return (
    <Modal open={!!name} onClose={onClose} className="w-full max-w-[720px] overflow-hidden !bg-[#0B0B0F] text-white" z={75}>
      <div className="flex items-center justify-between px-5 py-3 text-[12px] text-white/70">
        <span>Video call · 30 min</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />Waiting room</span>
      </div>
      <div className="relative mx-5 flex aspect-video items-center justify-center rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900">
        <div className="text-center">
          <div className="mx-auto w-fit"><Avatar name={name ?? ''} size={72} /></div>
          <p className="mt-3 text-[15px] font-semibold">{name}</p>
          <p className="text-[12px] text-white/60">Connecting…</p>
        </div>
        <div className="absolute bottom-3 right-3 flex h-24 w-36 items-center justify-center rounded-lg border border-white/10 bg-zinc-700">
          {cam ? <Avatar name={user ? user.firstName + ' ' + user.lastName : 'You'} src={user?.photo} size={44} /> : <VideoOff size={18} className="text-white/60" />}
        </div>
      </div>
      <div className="flex justify-center gap-3 py-5">
        <button onClick={() => setMic(!mic)} aria-label="Toggle microphone" className={`flex h-11 w-11 items-center justify-center rounded-full ${mic ? 'bg-white/10 hover:bg-white/20' : 'bg-white text-ink'}`}>{mic ? <Mic size={18} /> : <MicOff size={18} />}</button>
        <button onClick={() => setCam(!cam)} aria-label="Toggle camera" className={`flex h-11 w-11 items-center justify-center rounded-full ${cam ? 'bg-white/10 hover:bg-white/20' : 'bg-white text-ink'}`}>{cam ? <Video size={18} /> : <VideoOff size={18} />}</button>
        <button onClick={onClose} aria-label="Leave call" className="flex h-11 w-14 items-center justify-center rounded-full bg-[#E5484D] hover:bg-red-600"><PhoneOff size={18} /></button>
      </div>
    </Modal>
  )
}

export default function AppLayout() {
  const [mobile, setMobile] = useState(false)
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  useEffect(() => { setMobile(false); mainRef.current?.scrollTo(0, 0) }, [pathname])
  return (
    <div className="flex h-full">
      <div className="hidden h-full shrink-0 lg:block"><Sidebar /></div>
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobile(false)} />
          <div className="relative h-full w-fit animate-rise"><Sidebar onNavigate={() => setMobile(false)} /></div>
        </div>
      )}
      <main ref={mainRef} className="relative h-full min-w-0 flex-1 overflow-y-auto">
        <button onClick={() => setMobile(true)} className="m-4 mb-0 rounded-lg border border-line p-2 lg:hidden" aria-label="Open menu"><Menu size={16} /></button>
        <Outlet />
      </main>
      <CallNotifier />
    </div>
  )
}

export function PlaceholderPage({ title }: { title: string }) {
  const { user } = useStore()
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return (
    <div className="px-6 py-8 lg:px-10">
      <h1 className="text-[22px] font-semibold tracking-tight">{title === 'Home' ? `${greet}, ${user?.firstName ?? 'Aanya'}` : title}</h1>
      <p className="mt-1 text-[13px] text-[#71717A]">{title === 'Home' ? 'Here’s what’s happening with your page today.' : 'This section is outside the scope of the assignment.'}</p>
      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card p-4"><div className="h-2.5 w-24 rounded bg-zinc-200" /><div className="mt-3 h-4 w-14 rounded bg-zinc-200" /></div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="card space-y-3 p-5">
            {[60, 80, 70, 50, 75].map((w, k) => <div key={k} className="h-2.5 rounded bg-zinc-200" style={{ width: `${w}%` }} />)}
          </div>
        ))}
      </div>
    </div>
  )
}
