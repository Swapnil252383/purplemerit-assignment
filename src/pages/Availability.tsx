import { useEffect, useMemo, useRef, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronDown, Globe, IndianRupee, Phone, Plus, ShieldCheck, Tag, Video, X } from 'lucide-react'
import { ErrorText, Modal, Spinner } from '../components/ui'
import { DAYS, useStore, type Availability as Av, type DayKey, type Range } from '../store'

/* ---------- time helpers ---------- */
const TIMES = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2), m = i % 2 ? 30 : 0
  const hh = h % 12 === 0 ? 12 : h % 12
  return `${hh}:${m ? '30' : '00'} ${h < 12 ? 'AM' : 'PM'}`
})
const toMin = (t: string) => {
  const [hm, ap] = t.split(' ')
  const [h, m] = hm.split(':').map(Number)
  return ((h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + m
}
const rangeError = (ranges: Range[], i: number) => {
  const r = ranges[i]
  if (toMin(r.end) <= toMin(r.start)) return 'End time must be after start time'
  const overlap = ranges.some((o, k) => k !== i && toMin(r.start) < toMin(o.end) && toMin(o.start) < toMin(r.end))
  return overlap ? 'This overlaps another time range' : ''
}
const clone = (a: Av): Av => JSON.parse(JSON.stringify(a))
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

function Select({ value, options, onChange, className = '' }: { value: string; options: string[]; onChange: (v: string) => void; className?: string }) {
  return (
    <span className={`relative inline-flex items-center ${className}`}>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-8 cursor-pointer appearance-none rounded-md bg-zinc-100 pl-3 pr-8 text-[12.5px] font-medium outline-none hover:bg-zinc-200/70 focus:ring-2 focus:ring-ink/10">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      <ChevronDown size={13} className="pointer-events-none absolute right-2.5 text-[#71717A]" />
    </span>
  )
}

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close()
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open, close])
  return ref
}

function RangeChip({ r, error, onChange, onRemove }: { r: Range; error: string; onChange: (r: Range) => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useOutside(open, () => setOpen(false))
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} title={error || undefined} className={`h-9 whitespace-nowrap rounded-lg border px-3 text-[12.5px] font-medium transition hover:border-ink/40 ${open ? 'border-ink ring-2 ring-ink/10' : error ? 'border-red-400 text-red-600' : 'border-line'}`}>
        {r.start} – {r.end}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-1.5 w-[290px] animate-rise rounded-xl border border-line bg-white p-3 shadow-pop">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <TimeList value={r.start} onPick={(start) => onChange({ ...r, start })} />
            <span className="text-[#A1A1AA]">–</span>
            <TimeList value={r.end} onPick={(end) => onChange({ ...r, end })} />
          </div>
          {error && <ErrorText>{error}</ErrorText>}
          <div className="mt-3 flex justify-between">
            <button onClick={onRemove} className="text-[12px] font-medium text-red-600 hover:underline">Remove</button>
            <button onClick={() => setOpen(false)} className="btn h-7 bg-ink px-3 text-[12px] text-white">Done</button>
          </div>
        </div>
      )}
    </div>
  )
}

function TimeList({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current?.querySelector('[data-active="true"]') as HTMLElement | null
    if (el && ref.current) ref.current.scrollTop = el.offsetTop - 60
  }, [])
  return (
    <div ref={ref} className="h-40 overflow-y-auto rounded-lg border border-line py-1">
      {TIMES.map((t) => (
        <button key={t} data-active={t === value} onClick={() => onPick(t)} className={`block w-full px-2.5 py-1.5 text-left text-[12px] ${t === value ? 'bg-ink font-medium text-white' : 'hover:bg-zinc-100'}`}>{t}</button>
      ))}
    </div>
  )
}

function CopyPopover({ day, onCopy }: { day: DayKey; onCopy: (targets: DayKey[]) => void }) {
  const [open, setOpen] = useState(false)
  const others = DAYS.filter((d) => d !== day)
  const [sel, setSel] = useState<DayKey[]>([])
  const ref = useOutside(open, () => setOpen(false))
  useEffect(() => { if (open) setSel(others.filter((d) => !['Saturday', 'Sunday'].includes(d))) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="text-[12px] text-[#71717A] hover:text-ink">Copy</button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-1.5 w-[230px] animate-rise rounded-xl border border-line bg-white p-3 shadow-pop">
          <p className="text-[12.5px] font-semibold">Copy {day}’s hours to</p>
          <div className="mt-2 space-y-1">
            {others.map((d) => (
              <label key={d} className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1 text-[12.5px] hover:bg-zinc-50">
                <input type="checkbox" className="h-3.5 w-3.5 accent-ink" checked={sel.includes(d)} onChange={(e) => setSel(e.target.checked ? [...sel, d] : sel.filter((x) => x !== d))} />{d}
              </label>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-[#71717A]">Replaces the hours on the days you pick.</p>
          <div className="mt-3 flex justify-end gap-2">
            <button onClick={() => setOpen(false)} className="btn h-8 px-3 text-[12px] hover:bg-zinc-50">Cancel</button>
            <button disabled={!sel.length} onClick={() => { onCopy(sel); setOpen(false) }} className="btn h-8 bg-ink px-3 text-[12px] text-white disabled:opacity-40">Copy to {sel.length} day{sel.length === 1 ? '' : 's'}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Availability() {
  const nav = useNavigate()
  const { availability, setAvailability, bookingsSetup, setBookingsSetup, toast, user } = useStore()
  const [draft, setDraft] = useState<Av>(() => clone(availability))
  const [tab, setTab] = useState<'availability' | 'pricing'>('availability')
  const [saving, setSaving] = useState(false)
  const [addOff, setAddOff] = useState(false)
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(availability) || !bookingsSetup, [draft, availability, bookingsSetup])
  const hoursError = DAYS.some((d) => draft.days[d].on && draft.days[d].ranges.some((_, i) => rangeError(draft.days[d].ranges, i)))
  const pricingError = !draft.pricing.video.on && !draft.pricing.voice.on
    ? 'Turn on at least one call type so people can book you.'
    : (['video', 'voice'] as const).some((k) => draft.pricing[k].on && draft.pricing[k].price < 99)
      ? 'Set a price of at least ₹99 for each call type that’s on.'
      : ''
  const hasErrors = hoursError || !!pricingError
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !saving && currentLocation.pathname !== nextLocation.pathname && JSON.stringify(draft) !== JSON.stringify(availability))

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (JSON.stringify(draft) !== JSON.stringify(availability)) e.preventDefault() }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [draft, availability])

  const update = (fn: (d: Av) => void) => setDraft((prev) => { const n = clone(prev); fn(n); return n })

  const save = async (after?: () => void) => {
    if (hasErrors) return
    setSaving(true)
    await new Promise((r) => setTimeout(r, 900))
    setAvailability(draft)
    setSaving(false)
    const first = !bookingsSetup
    setBookingsSetup(true)
    toast(first ? 'You’re all set — your booking page is live' : 'Changes saved. New bookings will follow your updated hours.')
    after?.()
  }

  const addRange = (d: DayKey) => update((n) => {
    const rs = n.days[d].ranges
    const last = rs[rs.length - 1]
    const startIdx = last ? Math.min(46, TIMES.indexOf(last.end) + 2) : 18
    rs.push({ start: TIMES[startIdx], end: TIMES[Math.min(47, startIdx + 2)] })
    n.days[d].on = true
  })

  const link = `creators.app/${user?.username ?? 'aanya'}`

  return (
    <div className="px-6 pb-28 pt-6 lg:px-8">
      <button onClick={() => nav('/bookings')} className="flex items-center gap-1.5 text-[12.5px] text-[#52525B] hover:text-ink"><ArrowLeft size={14} />Bookings</button>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight">Availability &amp; pricing</h1>
          <p className="mt-1 text-[13px] text-[#52525B]">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative inline-flex items-center">
            <Globe size={14} className="pointer-events-none absolute left-3 text-[#52525B]" />
            <select value={draft.timezone} onChange={(e) => update((n) => { n.timezone = e.target.value })} className="h-10 cursor-pointer appearance-none rounded-lg border border-line bg-white pl-8 pr-8 text-[12.5px] outline-none hover:bg-zinc-50">
              {['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)', 'Asia/Singapore (SGT)'].map((t) => <option key={t}>{t}</option>)}
            </select>
            <ChevronDown size={13} className="pointer-events-none absolute right-3 text-[#71717A]" />
          </span>
          <button onClick={() => save()} disabled={!dirty || saving || hasErrors} className="btn h-10 whitespace-nowrap bg-ink px-4 text-[13px] text-white hover:bg-black disabled:bg-zinc-200 disabled:text-[#A1A1AA]">
            {saving ? <><Spinner />Saving…</> : 'Save availability'}
          </button>
        </div>
      </div>

      <div className="mt-5 inline-flex rounded-lg border border-line p-0.5 text-[12.5px]">
        <button onClick={() => setTab('availability')} className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 font-medium ${tab === 'availability' ? 'bg-zinc-100 text-ink' : 'text-[#71717A] hover:text-ink'}`}><CalendarDays size={13} />Availability</button>
        <button onClick={() => setTab('pricing')} className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 font-medium ${tab === 'pricing' ? 'bg-zinc-100 text-ink' : 'text-[#71717A] hover:text-ink'}`}><Tag size={13} />Pricing{pricingError && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}</button>
      </div>

      {tab === 'availability' ? (
        <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_300px]">
          <section className="card p-5">
            <h2 className="text-[15px] font-semibold">Weekly hours</h2>
            <p className="mt-1 max-w-[560px] text-[12.5px] leading-relaxed text-[#52525B]">Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
            <div className="mt-4 divide-y divide-line">
              {DAYS.map((d) => {
                const day = draft.days[d]
                return (
                  <div key={d} className="flex min-h-[56px] flex-wrap items-center gap-x-4 gap-y-2 py-2.5 sm:flex-nowrap">
                    <label className="flex w-[120px] shrink-0 cursor-pointer items-center gap-3 sm:w-[130px]">
                      <input type="checkbox" checked={day.on} onChange={(e) => update((n) => { n.days[d].on = e.target.checked; if (e.target.checked && !n.days[d].ranges.length) n.days[d].ranges = [{ start: '10:00 AM', end: '6:00 PM' }] })} className="h-[18px] w-[18px] cursor-pointer accent-ink" />
                      <span className={`text-[13.5px] font-medium ${day.on ? '' : 'text-[#A1A1AA]'}`}>{d}</span>
                    </label>
                    <div className="order-last flex w-full flex-wrap items-center gap-2 pl-[30px] sm:order-none sm:w-auto sm:flex-1 sm:pl-0">
                      {day.on ? (
                        <>
                          {day.ranges.map((r, i) => (
                            <RangeChip
                              key={i}
                              r={r}
                              error={rangeError(day.ranges, i)}
                              onChange={(nr) => update((n) => { n.days[d].ranges[i] = nr })}
                              onRemove={() => update((n) => { n.days[d].ranges.splice(i, 1); if (!n.days[d].ranges.length) n.days[d].on = false })}
                            />
                          ))}
                          <button onClick={() => addRange(d)} aria-label={`Add hours on ${d}`} className="flex h-7 w-7 items-center justify-center rounded-md border border-line hover:bg-zinc-50"><Plus size={13} /></button>
                        </>
                      ) : <span className="text-[12.5px] text-[#A1A1AA]">Unavailable</span>}
                    </div>
                    <span className="ml-auto sm:ml-0" /><CopyPopover day={d} onCopy={(targets) => update((n) => { targets.forEach((t) => { n.days[t] = JSON.parse(JSON.stringify(n.days[d])) }) })} />
                  </div>
                )
              })}
            </div>
            {hoursError && <ErrorText>Fix the highlighted time ranges before saving.</ErrorText>}
            <p className="mt-4 flex gap-2.5 rounded-xl bg-zinc-100/80 px-4 py-3 text-[12px] leading-relaxed text-[#3F3F46]"><ShieldCheck size={14} className="mt-0.5 shrink-0" />Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</p>
          </section>

          <div className="space-y-4">
            <section className="card p-4">
              <h3 className="text-[14px] font-semibold">Unavailable days</h3>
              <p className="mt-1 text-[12px] leading-snug text-[#71717A]">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              <div className="mt-3 space-y-2">
                {draft.unavailable.map((u) => {
                  const f = new Date(u.from), t = new Date(u.to)
                  return (
                    <div key={u.id} className="flex items-center gap-3 rounded-lg bg-zinc-100/80 px-3 py-2.5">
                      <div className="w-12 text-center leading-tight">
                        <p className="text-[9.5px] font-medium text-[#71717A]">{MONTHS[f.getMonth()]}</p>
                        <p className="text-[14px] font-semibold">{f.getDate()}{u.to !== u.from ? `–${t.getDate()}` : ''}</p>
                      </div>
                      <div className="flex-1"><p className="text-[12.5px] font-semibold">{u.label}</p><p className="text-[11px] text-[#71717A]">Unavailable all day</p></div>
                      <button aria-label="Remove" onClick={() => update((n) => { n.unavailable = n.unavailable.filter((x) => x.id !== u.id) })} className="text-[#71717A] hover:text-ink"><X size={14} /></button>
                    </div>
                  )
                })}
              </div>
              <button onClick={() => setAddOff(true)} className="btn mt-2.5 h-9 w-full border border-line text-[12.5px] hover:bg-zinc-50">Add unavailable days</button>
            </section>

            <section className="card p-4">
              <h3 className="text-[14px] font-semibold">Booking rules</h3>
              <p className="mt-1 text-[12px] text-[#71717A]">Recommended settings — most creators keep these.</p>
              <div className="mt-3 space-y-2.5 text-[12.5px]">
                <div className="flex items-center justify-between"><span>Break between calls</span><Select value={draft.rules.breakBetween} options={['None', '5 min', '10 min', '15 min', '30 min']} onChange={(v) => update((n) => { n.rules.breakBetween = v })} /></div>
                <div className="flex items-center justify-between"><span>Notice before a booking</span><Select value={draft.rules.notice} options={['2 hours', '12 hours', '24 hours', '48 hours']} onChange={(v) => update((n) => { n.rules.notice = v })} /></div>
                <div className="flex items-center justify-between"><span>Book up to</span><Select value={draft.rules.bookUpTo} options={['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead']} onChange={(v) => update((n) => { n.rules.bookUpTo = v })} /></div>
              </div>
              <button onClick={() => update((n) => { n.rules = { breakBetween: '15 min', notice: '24 hours', bookUpTo: '30 days ahead' } })} className="mt-3 text-[12px] font-medium hover:underline">Reset to recommended</button>
            </section>

            <section className="card p-4">
              <h3 className="text-[14px] font-semibold">Barter collaborations</h3>
              <p className="mt-1 text-[12px] leading-snug text-[#71717A]">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
              <p className="mt-3 flex items-center gap-2 text-[12.5px] font-semibold"><span className="h-1.5 w-1.5 rounded-full bg-ink" />Available to you — under 10,000 Instagram followers</p>
              <p className="mt-2 text-[11.5px] leading-snug text-[#71717A]">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
            </section>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid max-w-[760px] gap-4 md:grid-cols-2">
          {(['video', 'voice'] as const).map((k) => {
            const p = draft.pricing[k]
            return (
              <section key={k} className={`card p-5 transition ${p.on ? '' : 'opacity-60'}`}>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2.5 text-[14px] font-semibold">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100">{k === 'video' ? <Video size={15} /> : <Phone size={15} />}</span>
                    {k === 'video' ? 'Video call' : 'Voice call'}
                  </span>
                  <button role="switch" aria-checked={p.on} onClick={() => update((n) => { n.pricing[k].on = !p.on })} className={`relative h-5 w-9 rounded-full transition ${p.on ? 'bg-ink' : 'bg-zinc-300'}`}>
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${p.on ? 'left-[18px]' : 'left-0.5'}`} />
                  </button>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <label className="text-[12px] text-[#52525B]">Duration
                    <select disabled={!p.on} value={p.minutes} onChange={(e) => update((n) => { n.pricing[k].minutes = +e.target.value })} className="input mt-1.5 h-10 cursor-pointer">
                      {[15, 30, 45, 60].map((m) => <option key={m} value={m}>{m} min</option>)}
                    </select>
                  </label>
                  <label className="text-[12px] text-[#52525B]">Price
                    <span className="relative mt-1.5 block">
                      <IndianRupee size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                      <input disabled={!p.on} inputMode="numeric" value={p.price} onChange={(e) => update((n) => { n.pricing[k].price = +e.target.value.replace(/\D/g, '').slice(0, 6) })} className="input h-10 pl-8" />
                    </span>
                  </label>
                </div>
                <p className="mt-3 text-[11.5px] text-[#71717A]">You earn ₹{Math.round(p.price * 0.9).toLocaleString('en-IN')} after the 10% platform fee.</p>
              </section>
            )
          })}
          {pricingError && <div className="md:col-span-2"><ErrorText>{pricingError}</ErrorText></div>}
        </div>
      )}

      {/* floating booking link */}
      <div className="fixed bottom-6 right-6 z-30 flex items-center gap-3 rounded-full border border-line bg-white py-1.5 pl-4 pr-1.5 shadow-pop">
        <Globe size={15} className="text-[#52525B]" />
        <div className="leading-tight"><p className="text-[10.5px] text-[#71717A]">Your booking page</p><p className="text-[12.5px] font-semibold">{link}</p></div>
        <button onClick={() => { navigator.clipboard?.writeText('https://' + link); toast('Booking link copied') }} className="btn h-8 border border-line px-3.5 text-[12px] hover:bg-zinc-50">Copy</button>
        <a href={`https://${link}`} target="_blank" rel="noreferrer" onClick={(e) => { e.preventDefault(); toast('Your booking page opens here once you share the link') }} className="btn h-8 rounded-full bg-ink px-3.5 text-[12px] text-white hover:bg-black"><ArrowUpRight size={13} />Open</a>
      </div>

      <AddUnavailable open={addOff} onClose={() => setAddOff(false)} onAdd={(u) => update((n) => { n.unavailable.push(u) })} />

      <Modal open={blocker.state === 'blocked'} onClose={() => blocker.reset?.()} className="w-full max-w-[360px] p-6" z={70}>
        <h3 className="text-[16px] font-semibold">Save changes to availability?</h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#52525B]">You changed your hours or pricing. If you leave now, your changes will be lost.</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button onClick={() => blocker.proceed?.()} className="btn h-10 border border-line text-[13px] hover:bg-zinc-50">Discard</button>
          <button disabled={hasErrors} onClick={() => save(() => blocker.proceed?.())} className="btn h-10 bg-ink text-[13px] text-white hover:bg-black disabled:opacity-40">{saving ? <Spinner /> : 'Save and leave'}</button>
        </div>
        <button onClick={() => blocker.reset?.()} className="mx-auto mt-3 block text-[12px] font-medium text-[#52525B] hover:text-ink">Keep editing</button>
      </Modal>
    </div>
  )
}

function AddUnavailable({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (u: Av['unavailable'][number]) => void }) {
  const today = new Date().toISOString().slice(0, 10)
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  const [label, setLabel] = useState('Travelling')
  const bad = to < from
  return (
    <Modal open={open} onClose={onClose} className="w-full max-w-[380px] p-6" z={65}>
      <h3 className="text-[16px] font-semibold">Add unavailable days</h3>
      <p className="mt-1 text-[12.5px] text-[#71717A]">No one can book you on these days.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-[12px] text-[#52525B]">From<input type="date" min={today} value={from} onChange={(e) => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value) }} className="input mt-1.5 h-10" /></label>
        <label className="text-[12px] text-[#52525B]">To<input type="date" min={from} value={to} onChange={(e) => setTo(e.target.value)} className={`input mt-1.5 h-10 ${bad ? 'input-error' : ''}`} /></label>
      </div>
      <p className="mt-4 text-[12px] text-[#52525B]">Reason</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {['Travelling', 'Holiday', 'Personal', 'Shoot day'].map((l) => (
          <button key={l} onClick={() => setLabel(l)} className={`rounded-full border px-3 py-1.5 text-[12.5px] ${label === l ? 'border-ink bg-ink text-white' : 'border-line hover:bg-zinc-50'}`}>{l}</button>
        ))}
      </div>
      {bad && <ErrorText>End date must be on or after the start date.</ErrorText>}
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onClose} className="btn h-10 border border-line px-4 text-[13px] hover:bg-zinc-50">Cancel</button>
        <button disabled={bad} onClick={() => { onAdd({ id: crypto.randomUUID(), label, from, to }); onClose() }} className="btn h-10 bg-ink px-4 text-[13px] text-white hover:bg-black disabled:opacity-40">Add days</button>
      </div>
    </Modal>
  )
}
