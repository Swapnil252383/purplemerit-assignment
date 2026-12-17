import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight, Calendar, CalendarDays, Check, ChevronRight, Clock, CreditCard, Gem, Link2,
  MoreHorizontal, Phone, Radio, Sparkles, TrendingUp, Video, X,
} from 'lucide-react'
import { Avatar, Modal } from '../components/ui'
import { fmtClock, inr, useStore, type CallRequest, type Upcoming } from '../store'

export default function Bookings() {
  const { bookingsSetup } = useStore()
  return bookingsSetup ? <Dashboard /> : <Intro />
}

/* ---------------- C0: first-time intro ---------------- */
function Intro() {
  const nav = useNavigate()
  const [ai, setAi] = useState(false)
  return (
    <div className="px-6 py-8 lg:px-8">
      <h1 className="text-[22px] font-semibold tracking-tight">Bookings</h1>
      <p className="mt-1 text-[13px] text-[#52525B]">Get booked for 1:1 calls by fans and brands.</p>

      <section className="relative mt-6 overflow-hidden rounded-2xl bg-[#18181B] px-8 py-10 text-white lg:px-11 lg:py-12">
        <div className="pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 md:block">
          {[340, 260, 180, 100].map((s) => <span key={s} className="absolute left-1/2 top-1/2 rounded-full border border-white/10" style={{ width: s, height: s, transform: 'translate(-50%,-50%)' }} />)}
          <div className="relative h-[340px] w-[340px]" />
        </div>
        <div className="pointer-events-none absolute right-[90px] top-1/2 hidden -translate-y-[70%] md:block">
          <div className="w-[200px] -rotate-[4deg] rounded-xl bg-white p-3 text-ink shadow-pop">
            <div className="flex items-start gap-2">
              <Avatar name="Priya" size={20} />
              <div className="flex-1"><p className="text-[12px] font-semibold leading-tight">Priya Sharma</p><p className="text-[10px] text-[#71717A]">Video · 30 min · Thu 4:00 PM</p></div>
              <span className="text-[12px] font-semibold">₹1,500</span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5"><span className="rounded-md border border-line py-1.5 text-center text-[11px]">Decline</span><span className="rounded-md bg-ink py-1.5 text-center text-[11px] text-white">Accept</span></div>
          </div>
          <span className="ml-24 mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-ink shadow"><Gem size={10} />Nike wants a collab call</span>
        </div>

        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/60">Bookings · 1:1 calls</p>
        <h2 className="mt-4 max-w-[420px] text-[30px] font-semibold leading-[1.2] tracking-tight">Get paid for your time, and let brands come to you</h2>
        <p className="mt-4 max-w-[420px] text-[14px] leading-relaxed text-white/70">Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
        <button onClick={() => nav('/bookings/availability')} className="btn mt-6 h-11 bg-white px-5 text-ink hover:bg-zinc-100">Set up bookings <ArrowUpRight size={15} /></button>
        <p className="mt-4 text-[11.5px] text-white/50">Takes about 3 minutes. Nothing goes live until you share your link.</p>
      </section>

      <section className="card mt-4">
        <div className="flex items-center justify-between border-b border-line px-6 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#52525B]">Get started · 2 steps · 1 optional</p>
          <div className="flex items-center gap-2 text-[12px] text-[#52525B]">
            <span className="h-1 w-6 rounded-full bg-zinc-200" /><span className={`h-1 w-6 rounded-full ${ai ? 'bg-ink' : 'bg-zinc-200'}`} />
            {ai ? 1 : 0} of 2 done
          </div>
        </div>
        <div className="grid md:grid-cols-2">
          <div className="border-line p-6 md:border-r">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-100 text-[11px] font-medium">1</span>
            <h3 className="mt-4 text-[15px] font-semibold">Set your hours &amp; prices</h3>
            <p className="mt-1.5 text-[13px] text-[#52525B]">Pick when people can book you and what each call costs — all on one page.</p>
            <button onClick={() => nav('/bookings/availability')} className="btn mt-5 h-9 bg-ink px-3.5 text-[12.5px] text-white hover:bg-black"><CalendarDays size={14} />Set hours &amp; prices</button>
          </div>
          <div className="border-t border-line p-6 md:border-t-0">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-100 text-[11px] font-medium">2</span>
            <h3 className="mt-4 flex items-center gap-2 text-[15px] font-semibold">Let AI take brand calls <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium text-[#52525B]">Optional</span></h3>
            <p className="mt-1.5 text-[13px] text-[#52525B]">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
            <button onClick={() => setAi(!ai)} className={`btn mt-5 h-9 px-3.5 text-[12.5px] ${ai ? 'border border-green-200 bg-green-50 text-green-700' : 'border border-line hover:bg-zinc-50'}`}>
              {ai ? <><Check size={14} />AI agent on</> : <><Sparkles size={14} />Turn on AI agent</>}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------------- C1: dashboard ---------------- */
function Dashboard() {
  const nav = useNavigate()
  const { requests, upcoming, setRequests, setUpcoming, toast, now, user } = useStore()
  const [tab, setTab] = useState<'fan' | 'brand'>('fan')
  const [panel, setPanel] = useState<CallRequest | null>(null)
  const [declining, setDeclining] = useState<CallRequest | null>(null)
  const [cancelling, setCancelling] = useState<Upcoming | 'all' | null>(null)

  const [details, setDetails] = useState<Upcoming | null>(null)
  const list = requests.filter((r) => r.kind === tab)
  // hide calls that already ended, keep the list in date order
  const visible = upcoming
    .filter((u) => !u.startsAt || u.startsAt + u.minutes * 60_000 > now)
    .sort((a, b) => (a.sortAt ?? 0) - (b.sortAt ?? 0))
  const next = visible[0]

  const accept = (r: CallRequest) => {
    setRequests((rs) => rs.filter((x) => x.id !== r.id))
    const [dow, rest] = r.date.split(', ')
    setUpcoming((us) => [...us, { id: 'a' + r.id, name: r.name, day: dow.toUpperCase(), date: parseInt(rest.split(' ')[1]) || 1, type: r.type, minutes: r.minutes, time: r.time, price: r.price, sortAt: r.sortAt }])
    setPanel(null)
    toast(`Call confirmed with ${r.name.split(' ')[0]} · ${r.date}, ${r.time.split(' – ')[0]}`, {
      label: 'Undo',
      run: () => { setUpcoming((us) => us.filter((u) => u.id !== 'a' + r.id)); setRequests((rs) => [r, ...rs]) },
    })
  }

  const decline = (r: CallRequest) => {
    setRequests((rs) => rs.filter((x) => x.id !== r.id))
    setDeclining(null)
    setPanel(null)
    toast(r.price ? `Request declined. ${r.name.split(' ')[0]} refunded ${inr(r.price)}` : `Request from ${r.name} declined`, { label: 'Undo', run: () => setRequests((rs) => [r, ...rs]) })
  }

  const cancelCalls = () => {
    if (cancelling === 'all') {
      const n = visible.length
      setUpcoming(() => [])
      toast(`${n} upcoming calls cancelled · everyone refunded`)
    } else if (cancelling) {
      setUpcoming((us) => us.filter((u) => u.id !== cancelling.id))
      toast(`Call with ${cancelling.name.split(' ')[0]} cancelled · ${inr(cancelling.price)} refunded`)
    }
    setCancelling(null)
  }

  return (
    <div className="px-6 py-8 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight">Bookings</h1>
          <p className="mt-1 text-[13px] text-[#52525B]">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <button onClick={() => nav('/bookings/availability')} className="btn h-10 border border-line px-4 text-[13px] hover:bg-zinc-50"><CalendarDays size={15} />Manage availability &amp; Pricing</button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          ['Total live streams', 1000],
          ['Total video calls', 1000 + upcoming.filter((u) => u.type === 'Video').length],
          ['Total audio calls', 1000 + upcoming.filter((u) => u.type === 'Voice').length],
          ['Total bookings', 1000 + upcoming.length],
        ].map(([label, v]) => (
          <div key={label} className="rounded-xl border border-line p-2">
            <div className="rounded-lg bg-[#F4F4F5] px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-[12.5px] text-[#52525B]"><Radio size={13} className="text-[#8B5CF6]" />{label}</p>
              <p className="mt-0.5 text-[16px] font-semibold">{Number(v).toLocaleString('en-IN')}</p>
            </div>
            <p className="flex items-center gap-1.5 px-1.5 pb-1 pt-3 text-[12.5px] text-[#71717A]"><TrendingUp size={14} className="text-green-600" /><span className="font-medium text-green-600">+12</span> from last week</p>
          </div>
        ))}
      </div>

      <hr className="my-6 border-line" />

      <div className="grid gap-5 xl:grid-cols-[1fr_272px]">
        <div className="min-w-0">
          <div className="flex items-center justify-between">
            <div className="inline-flex rounded-lg border border-line p-0.5 text-[12.5px]">
              {(['brand', 'fan'] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} className={`rounded-md px-3.5 py-1.5 font-medium transition ${tab === t ? 'bg-ink text-white' : 'text-[#52525B] hover:text-ink'}`}>
                  {t === 'brand' ? 'Brands' : 'Fans'}
                </button>
              ))}
            </div>
            <button onClick={() => toast('Past calls: 24 completed this month')} className="flex items-center gap-1 text-[12.5px] font-medium text-[#3F3F46] hover:text-ink">Past calls <ChevronRight size={14} /></button>
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px]">
            <p className="flex items-center gap-2 font-medium uppercase tracking-[0.1em] text-[#52525B]">Needs your response <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-ink">{list.length}</span></p>
            <p className="hidden text-[#71717A] sm:block">Unanswered requests expire after 48h, or 2h before the call</p>
          </div>

          <div className="mt-3 space-y-3">
            {list.length === 0 && (
              <div className="rounded-2xl border border-dashed border-line px-6 py-10 text-center">
                <p className="text-[13.5px] font-medium">You’re all caught up</p>
                <p className="mt-1 text-[12.5px] text-[#71717A]">New {tab === 'fan' ? 'fan' : 'brand'} requests will show up here.</p>
              </div>
            )}
            {list.map((r) => (
              <RequestCard key={r.id} r={r} active={panel?.id === r.id} onView={() => setPanel(r)} onDecline={() => setDeclining(r)} onAccept={() => accept(r)} />
            ))}
          </div>

          <p className="mt-7 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#52525B]">Upcoming <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-ink">{visible.length}</span></p>
          <div className="mt-3 divide-y divide-line rounded-2xl border border-line">
            {visible.length === 0 && <p className="px-5 py-8 text-center text-[12.5px] text-[#71717A]">No upcoming calls.</p>}
            {visible.map((u) => <UpcomingRow key={u.id} u={u} now={now} onCancel={() => setCancelling(u)} onDetails={() => setDetails(u)} />)}
          </div>
          {visible.length > 1 && (
            <div className="mt-5 flex justify-center">
              <button onClick={() => setCancelling('all')} className="btn h-9 bg-[#EF4444] px-4 text-[12.5px] text-white hover:bg-red-600">Cancel all upcoming calls</button>
            </div>
          )}
        </div>

        <aside className="space-y-3">
          {next && <NextCallCard u={next} now={now} />}
          <button onClick={() => setTab('brand')} className="flex w-full items-center gap-3 rounded-xl border border-line px-4 py-3 text-left hover:bg-zinc-50">
            <Sparkles size={15} className="shrink-0" />
            <span className="flex-1 text-[12.5px] leading-snug">Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
            <span className="flex items-center text-[12px] font-medium">View all <ChevronRight size={13} /></span>
          </button>
          <div className="rounded-xl border border-line p-4">
            <p className="text-[13.5px] font-semibold">Your booking link</p>
            <p className="mt-1 text-[12px] leading-snug text-[#71717A]">One link for everyone — bio, DMs, stories. Fans and brands book from the same page; we ask who they are when booking.</p>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-[12.5px]">
              <Link2 size={13} className="text-[#71717A]" /><span className="flex-1 truncate">creators.app/{user?.username ?? 'aanya'}</span>
              <button onClick={() => { navigator.clipboard?.writeText(`https://creators.app/${user?.username ?? 'aanya'}`); toast('Booking link copied') }} className="rounded-md border border-line bg-white px-2 py-0.5 text-[11.5px] font-medium hover:bg-zinc-50">Copy</button>
            </div>
            <button onClick={() => toast('Opening your booking page preview…')} className="mt-2.5 flex items-center gap-1.5 text-[12px] font-medium text-[#3F3F46] hover:text-ink"><ArrowUpRight size={13} />Preview booking page</button>
          </div>
        </aside>
      </div>

      <SidePanel r={panel} onClose={() => setPanel(null)} onAccept={accept} onDecline={(r) => setDeclining(r)} />
      <DeclineModal r={declining} onClose={() => setDeclining(null)} onConfirm={decline} />
      <CallDetails u={details} now={now} onClose={() => setDetails(null)} onCancel={(u) => { setDetails(null); setCancelling(u) }} />

      <Modal open={!!cancelling} onClose={() => setCancelling(null)} className="w-full max-w-[400px] p-6" z={65}>
        <h3 className="text-[16px] font-semibold">{cancelling === 'all' ? `Cancel all ${visible.length} upcoming calls?` : `Cancel call with ${typeof cancelling === 'object' && cancelling ? cancelling.name : ''}?`}</h3>
        <p className="mt-1.5 text-[13px] text-[#52525B]">{cancelling === 'all' ? 'Everyone gets a full refund and a note with your booking link to pick another time.' : 'They’ll get a full refund automatically and a link to pick another time.'}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setCancelling(null)} className="btn h-10 border border-line px-4 text-[13px] hover:bg-zinc-50">Keep {cancelling === 'all' ? 'calls' : 'call'}</button>
          <button onClick={cancelCalls} className="btn h-10 bg-[#EF4444] px-4 text-[13px] text-white hover:bg-red-600">Cancel {cancelling === 'all' ? 'all' : 'call'}</button>
        </div>
      </Modal>
    </div>
  )
}

function TypeIcon({ type, size = 13 }: { type: 'Video' | 'Voice'; size?: number }) {
  return type === 'Video' ? <Video size={size} /> : <Phone size={size} />
}

function RequestCard({ r, active, onView, onDecline, onAccept }: { r: CallRequest; active: boolean; onView: () => void; onDecline: () => void; onAccept: () => void }) {
  return (
    <div className={`rounded-2xl border bg-white p-4 transition ${active ? 'border-ink ring-1 ring-ink' : 'border-line'}`}>
      <div className="flex items-start gap-3">
        <Avatar name={r.name} size={26} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-[14px] font-semibold">{r.name}</p>
            <span className="flex items-center gap-1 text-[12px] text-[#52525B]"><TypeIcon type={r.type} />{r.type} · {r.minutes} min</span>
          </div>
          <p className="mt-0.5 text-[12px] text-[#71717A]">{r.handle} · {r.meta}</p>
        </div>
        <div className="text-right">
          <p className="text-[15px] font-semibold">{r.price ? inr(r.price) : 'Collab'}</p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#FFF4E5] px-2 py-0.5 text-[11px] font-medium text-[#C2410C]"><Clock size={11} />Respond in {r.respondIn}</span>
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 text-[12.5px]"><Calendar size={13} className="text-[#52525B]" />{r.date} · {r.time}</p>
      {r.conflict && <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2 py-1 text-[11px] text-[#3F3F46]"><Clock size={11} />1 other request for this time · the first one you accept gets the slot</p>}
      <p className="mt-2.5 line-clamp-1 text-[12.5px] text-[#3F3F46]">“{r.message}”</p>
      <div className="mt-3.5 flex items-center justify-between">
        <button onClick={onView} className="flex items-center gap-1 text-[12.5px] font-medium text-[#3F3F46] hover:text-ink">View details <ChevronRight size={13} /></button>
        <div className="flex gap-2">
          <button onClick={onDecline} className="btn h-8 border border-line px-3.5 text-[12.5px] hover:bg-zinc-50">Decline</button>
          <button onClick={onAccept} className="btn h-8 bg-ink px-3.5 text-[12.5px] text-white hover:bg-black">Accept</button>
        </div>
      </div>
    </div>
  )
}

function countdown(ms: number) {
  const m = Math.max(0, Math.ceil(ms / 60_000))
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`
}

function UpcomingRow({ u, now, onCancel, onDetails }: { u: Upcoming; now: number; onCancel: () => void; onDetails: () => void }) {
  const { toast } = useStore()
  const [menu, setMenu] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menu) return
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setMenu(false)
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [menu])

  const diff = u.startsAt ? u.startsAt - now : Infinity
  const live = diff <= 0 && diff > -u.minutes * 60_000
  const joinable = diff <= 10 * 60_000 && !live && diff > 0
  const time = u.startsAt ? `${fmtClock(u.startsAt)} – ${fmtClock(u.startsAt + u.minutes * 60_000)}` : u.time
  const today = u.day === 'TODAY'

  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <div className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg ${today ? 'bg-ink text-white' : 'bg-zinc-100'}`}>
        <span className={`text-[9px] font-medium uppercase ${today ? 'text-white/70' : 'text-[#71717A]'}`}>{u.day}</span>
        <span className="text-[16px] font-semibold leading-none">{u.date}</span>
      </div>
      <Avatar name={u.name} size={22} />
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-semibold">{u.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-[#52525B]"><TypeIcon type={u.type} size={12} />{time} · {u.type} · {u.minutes} min · {inr(u.price)}</p>
      </div>
      {u.startsAt && (live || joinable) ? (
        <button onClick={() => window.dispatchEvent(new Event('open-call-room'))} className="btn h-8 bg-[#E5484D] px-3 text-[12px] text-white hover:bg-red-600">
          {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}<Video size={13} />Join now
        </button>
      ) : u.startsAt ? (
        <span className="hidden items-center gap-1.5 text-[12px] text-[#52525B] sm:flex"><Clock size={13} />Starts in {countdown(diff)}</span>
      ) : (
        <button onClick={onDetails} className="btn h-8 border border-line px-3 text-[12px] hover:bg-zinc-50">Details</button>
      )}
      <div ref={ref} className="relative">
        <button onClick={() => setMenu(!menu)} aria-label="More" className="rounded-md p-1.5 text-[#71717A] hover:bg-zinc-100"><MoreHorizontal size={16} /></button>
        {menu && (
          <div className="absolute bottom-full right-0 z-20 mb-1 w-44 animate-rise rounded-xl border border-line bg-white p-1 text-[12.5px] shadow-pop">
            <button onClick={() => { setMenu(false); toast(`Reschedule link sent to ${u.name.split(' ')[0]}`) }} className="w-full rounded-lg px-3 py-2 text-left hover:bg-zinc-50">Reschedule</button>
            <button onClick={() => { setMenu(false); toast(`Message sent to ${u.name.split(' ')[0]}`) }} className="w-full rounded-lg px-3 py-2 text-left hover:bg-zinc-50">Message</button>
            <button onClick={() => { setMenu(false); onCancel() }} className="w-full rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50">Cancel call</button>
          </div>
        )}
      </div>
    </div>
  )
}

function NextCallCard({ u, now }: { u: Upcoming; now: number }) {
  const diff = u.startsAt ? u.startsAt - now : Infinity
  const live = diff <= 0 && diff > -u.minutes * 60_000
  const open = diff <= 10 * 60_000
  const opensAt = u.startsAt ? fmtClock(u.startsAt - 10 * 60_000) : ''
  return (
    <div className="rounded-xl bg-[#18181B] p-4 text-white">
      <div className="flex items-center justify-between">
        <span className={`rounded-md px-2 py-0.5 text-[11px] ${live ? 'bg-red-500/20 text-red-300' : 'bg-white/10'}`}>{live ? '● Live now' : 'Next call'}</span>
        <span className="text-[12px] text-white/70">{live ? `Started ${countdown(-diff)} ago` : u.startsAt ? `in ${countdown(diff)}` : `${u.day} ${u.date}`}</span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[13px] font-semibold">{u.name[0]}</span>
        <div>
          <p className="text-[14px] font-semibold">{u.name}</p>
          <p className="text-[11.5px] text-white/60">{u.startsAt ? `Today · ${fmtClock(u.startsAt)}` : u.time} · {u.type} · {u.minutes} min</p>
        </div>
      </div>
      {u.startsAt && open ? (
        <button onClick={() => window.dispatchEvent(new Event('open-call-room'))} className="btn mt-4 h-9 w-full bg-[#E5484D] text-[13px] text-white hover:bg-red-600"><Video size={14} />Join now</button>
      ) : (
        <div className="mt-4 rounded-lg bg-white/10 py-2 text-center text-[13px] font-medium">{u.startsAt ? `Opens at ${opensAt}` : 'Scheduled'}</div>
      )}
      <p className="mt-2.5 text-[11px] text-white/50">{live ? `${u.name.split(' ')[0]} is waiting in the call.` : 'You can join 10 minutes before the call.'}</p>
    </div>
  )
}

function SidePanel({ r, onClose, onAccept, onDecline }: { r: CallRequest | null; onClose: () => void; onAccept: (r: CallRequest) => void; onDecline: (r: CallRequest) => void }) {
  useEffect(() => {
    if (!r) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [r, onClose])
  if (!r) return null
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 animate-fade bg-black/25" onClick={onClose} />
      <aside role="dialog" aria-label="Request details" className="absolute right-0 top-0 flex h-full w-full max-w-[400px] animate-slide flex-col bg-white shadow-pop">
        <div className="flex items-start gap-3 border-b border-line px-6 pb-5 pt-6">
          <Avatar name={r.name} size={40} />
          <div className="flex-1">
            <p className="text-[16px] font-semibold">{r.name}</p>
            <p className="text-[12px] text-[#71717A]">{r.handle}{r.fanSince ? ` · Fan since ${r.fanSince}` : ` · ${r.meta}`}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px]">{r.meta.split(' · ')[0]}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4E5] px-2 py-0.5 text-[11px] text-[#C2410C]"><Clock size={10} />Respond in {r.respondIn}</span>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-[#71717A] hover:text-ink"><X size={16} /></button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {[
            { icon: <TypeIcon type={r.type} size={14} />, k: 'Call', v: `${r.type} call · ${r.minutes} min` },
            { icon: <Calendar size={14} />, k: 'When', v: `${r.date} · ${r.time} IST`, note: r.conflict ? '1 other request for this time — the first one you accept gets the slot' : undefined },
            r.price
              ? { icon: <CreditCard size={14} />, k: 'Payment', v: `${inr(r.price)} paid`, note: `Held safely until you accept. Refunded to ${r.name.split(' ')[0]} automatically if you decline.` }
              : { icon: <Gem size={14} />, k: 'Collab', v: 'Paid brand collaboration', note: 'Your AI agent screened this request.' },
          ].map((row) => (
            <div key={row.k} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line text-[#52525B]">{row.icon}</span>
              <div>
                <p className="text-[11.5px] text-[#71717A]">{row.k}</p>
                <p className="text-[14px] font-semibold">{row.v}</p>
                {row.note && <p className="mt-0.5 text-[11.5px] text-[#71717A]">{row.note}</p>}
              </div>
            </div>
          ))}
          <div className="rounded-xl bg-zinc-100/80 p-4">
            <p className="text-[11.5px] text-[#52525B]"><span className="font-medium text-ink">Message</span> from {r.name.split(' ')[0]}</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed">“{r.message}”</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button onClick={() => onDecline(r)} className="btn h-10 border border-red-300 px-5 text-[13px] text-red-600 hover:bg-red-50">Decline</button>
          <button onClick={() => onAccept(r)} className="btn h-10 bg-ink px-5 text-[13px] text-white hover:bg-black">Accept</button>
        </div>
      </aside>
    </div>
  )
}

const REASONS = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']

function DeclineModal({ r, onClose, onConfirm }: { r: CallRequest | null; onClose: () => void; onConfirm: (r: CallRequest) => void }) {
  const [reason, setReason] = useState(REASONS[0])
  const [msg, setMsg] = useState('')
  const [link, setLink] = useState(true)
  useEffect(() => { setReason(REASONS[0]); setMsg(''); setLink(true) }, [r?.id])
  if (!r) return null
  const first = r.name.split(' ')[0]
  return (
    <Modal open onClose={onClose} className="w-full max-w-[440px] p-6" z={65}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-[17px] font-semibold">Decline {first}’s request?</h3>
          <p className="mt-0.5 text-[12px] text-[#71717A]">{r.date} · {r.time.split(' – ')[0]} · {r.type} · {r.minutes} min{r.price ? ` · ${inr(r.price)}` : ''}</p>
        </div>
        <button onClick={onClose} aria-label="Close" className="text-[#71717A] hover:text-ink"><X size={16} /></button>
      </div>
      <p className="mt-5 text-[13px] font-medium">Reason</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {REASONS.map((x) => (
          <button key={x} onClick={() => setReason(x)} className={`rounded-full border px-3 py-1.5 text-[12.5px] transition ${reason === x ? 'border-ink bg-ink text-white' : 'border-line hover:bg-zinc-50'}`}>{x}</button>
        ))}
      </div>
      <p className="mt-5 text-[13px] font-medium">Message for {first} <span className="font-normal text-[#A1A1AA]">(optional)</span></p>
      <p className="mt-0.5 text-[11.5px] text-[#71717A]">{first} will see this. A short note on why helps.</p>
      <div className="relative mt-2">
        <textarea value={msg} maxLength={300} onChange={(e) => setMsg(e.target.value)} rows={3} placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`} className="w-full resize-none rounded-lg border border-line px-3.5 py-2.5 text-[13px] outline-none placeholder:text-[#A1A1AA] focus:border-ink/60 focus:ring-4 focus:ring-ink/5" />
        <span className="absolute bottom-2.5 right-3 text-[11px] text-[#A1A1AA]">{msg.length} / 300</span>
      </div>
      <label className="mt-3 flex cursor-pointer items-start gap-2.5">
        <input type="checkbox" checked={link} onChange={(e) => setLink(e.target.checked)} className="mt-0.5 h-4 w-4 accent-ink" />
        <span><span className="block text-[13px] font-medium">Send my booking link so {first} can pick another time</span><span className="block text-[11.5px] text-[#71717A]">They’ll see your open times for the next 30 days.</span></span>
      </label>
      {r.price > 0 && <p className="mt-4 flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2.5 text-[12px] text-[#3F3F46]"><CreditCard size={13} />{first} gets {inr(r.price)} back automatically. The slot opens up for others.</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button onClick={onClose} className="btn h-10 border border-line px-4 text-[13px] hover:bg-zinc-50">Cancel</button>
        <button onClick={() => onConfirm(r)} className="btn h-10 bg-[#E5484D] px-4 text-[13px] text-white hover:bg-red-600">Decline request</button>
      </div>
    </Modal>
  )
}


function CallDetails({ u, now, onClose, onCancel }: { u: Upcoming | null; now: number; onClose: () => void; onCancel: (u: Upcoming) => void }) {
  const { toast } = useStore()
  useEffect(() => {
    if (!u) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [u, onClose])
  if (!u) return null
  const time = u.startsAt ? `${fmtClock(u.startsAt)} – ${fmtClock(u.startsAt + u.minutes * 60_000)}` : u.time
  const when = `${u.day === 'TODAY' ? 'Today' : u.day.charAt(0) + u.day.slice(1).toLowerCase()} ${u.date} · ${time} IST`
  const joinable = !!u.startsAt && u.startsAt - now <= 10 * 60_000
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 animate-fade bg-black/25" onClick={onClose} />
      <aside role="dialog" aria-label="Call details" className="absolute right-0 top-0 flex h-full w-full max-w-[400px] animate-slide flex-col bg-white shadow-pop">
        <div className="flex items-start gap-3 border-b border-line px-6 pb-5 pt-6">
          <Avatar name={u.name} size={40} />
          <div className="flex-1">
            <p className="text-[16px] font-semibold">{u.name}</p>
            <p className="text-[12px] text-[#71717A]">Confirmed booking</p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700"><Check size={11} />Paid · {inr(u.price)}</span>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-[#71717A] hover:text-ink"><X size={16} /></button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {[
            { icon: <TypeIcon type={u.type} size={14} />, k: 'Call', v: `${u.type} call · ${u.minutes} min` },
            { icon: <Calendar size={14} />, k: 'When', v: when, note: 'You can join 10 minutes before the call starts.' },
            { icon: <CreditCard size={14} />, k: 'Payment', v: `${inr(u.price)} paid`, note: 'Released to your wallet after the call. Refunded automatically if you cancel.' },
          ].map((row) => (
            <div key={row.k} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line text-[#52525B]">{row.icon}</span>
              <div>
                <p className="text-[11.5px] text-[#71717A]">{row.k}</p>
                <p className="text-[14px] font-semibold">{row.v}</p>
                {row.note && <p className="mt-0.5 text-[11.5px] text-[#71717A]">{row.note}</p>}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between gap-2 border-t border-line px-6 py-4">
          <button onClick={() => onCancel(u)} className="btn h-10 border border-red-300 px-4 text-[13px] text-red-600 hover:bg-red-50">Cancel call</button>
          {joinable
            ? <button onClick={() => { onClose(); window.dispatchEvent(new Event('open-call-room')) }} className="btn h-10 bg-[#E5484D] px-4 text-[13px] text-white hover:bg-red-600"><Video size={14} />Join now</button>
            : <button onClick={() => { onClose(); toast(`Reschedule link sent to ${u.name.split(' ')[0]}`) }} className="btn h-10 bg-ink px-4 text-[13px] text-white hover:bg-black">Reschedule</button>}
        </div>
      </aside>
    </div>
  )
}
