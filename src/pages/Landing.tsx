import { useNavigate, useLocation } from 'react-router-dom'
import { CalendarDays, Clock, Phone, TrendingUp, Video } from 'lucide-react'
import AuthModal from '../auth/AuthModal'

const NAV = ['Features', 'Bookings', 'Pricing', 'Creators']

/** Product preview that sits in the Figma "image placeholder" slot. */
function HeroPreview() {
  return (
    <div className="relative mx-auto mt-14 max-w-[900px] md:aspect-[16/7] overflow-hidden rounded-md bg-[#E4E4E7] p-5 text-left md:p-8">
      <div className="grid h-full gap-4 md:grid-cols-[1fr_210px]">
        {/* requests */}
        <div className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-ink">Bookings</p>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] text-[#52525B]">2 new requests</span>
          </div>
          {[
            { n: 'Priya Sharma', t: 'Video · 30 min · Thu 4:00 PM', p: '₹1,500', i: Video },
            { n: 'Rohan Mehta', t: 'Voice · 15 min · Fri 11:00 AM', p: '₹800', i: Phone },
            { n: 'Ananya Rao', t: 'Video · 30 min · Sat 12:00 PM', p: '₹1,500', i: Video },
          ].map((r) => (
            <div key={r.n} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-semibold text-zinc-600">{r.n[0]}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-ink">{r.n}</p>
                <p className="flex items-center gap-1 truncate text-[10.5px] text-[#71717A]"><r.i size={10} />{r.t}</p>
              </div>
              <span className="hidden text-[12px] font-semibold text-ink sm:block">{r.p}</span>
              <span className="rounded-md bg-ink px-2.5 py-1 text-[10.5px] font-medium text-white">Accept</span>
            </div>
          ))}
          <div className="mt-auto hidden items-center gap-2 text-[11px] text-[#71717A] md:flex">
            <TrendingUp size={12} className="text-green-600" /><span className="font-medium text-green-600">+12</span> bookings from last week
          </div>
        </div>
        {/* next call */}
        <div className="flex flex-col gap-3">
          <div className="rounded-xl bg-ink p-4 text-white">
            <div className="flex items-center justify-between text-[10px]"><span className="rounded bg-white/10 px-1.5 py-0.5">Next call</span><span className="text-white/60">in 2h 15m</span></div>
            <p className="mt-3 text-[13px] font-semibold">Kabir Singh</p>
            <p className="text-[10.5px] text-white/60">Today · 4:00 PM · Video</p>
            <div className="mt-3 rounded-md bg-white/10 py-1.5 text-center text-[11px]">Opens at 3:50 PM</div>
          </div>
          <div className="flex flex-1 flex-col justify-center rounded-xl bg-white p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-[10.5px] text-[#71717A]"><CalendarDays size={11} />Earned this month</p>
            <p className="mt-1 text-[20px] font-bold tracking-tight text-ink">₹24,300</p>
            <p className="mt-1 flex items-center gap-1 text-[10px] text-[#71717A]"><Clock size={10} />18 calls completed</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Landing() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const open = pathname === '/login' || pathname === '/signup'

  return (
    <div className="min-h-full bg-[#FAFAFA]">
      <div className={`transition duration-300 ${open ? 'pointer-events-none select-none blur-[6px]' : ''}`} aria-hidden={open}>
        <header className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
          <a href="/" className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-md bg-ink" />
            <span className="text-[15px] font-semibold tracking-tight text-ink">Creators.app</span>
          </a>
          <nav className="hidden gap-8 text-[13px] text-[#71717A] md:flex">
            {NAV.map((n) => <a key={n} href={`#${n.toLowerCase()}`} className="transition hover:text-ink">{n}</a>)}
          </nav>
          <div className="flex items-center gap-4">
            <button onClick={() => nav('/login')} className="text-[13px] font-medium text-[#3F3F46] hover:text-ink">Sign In</button>
            <button onClick={() => nav('/signup')} className="btn h-9 rounded-md bg-ink px-4 text-[13px] text-white hover:bg-black">Join as a Creator</button>
          </div>
        </header>

        <section className="mx-auto max-w-[1200px] px-6 pb-24 pt-16 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">For creators, coaches &amp; influencers</p>
          <h1 className="mx-auto mt-4 max-w-[620px] text-[44px] font-bold leading-[1.15] tracking-tight text-[#3F3F46]">Turn your audience into paid 1:1 calls</h1>
          <p className="mx-auto mt-5 max-w-[440px] text-[15px] leading-relaxed text-[#71717A]">
            Let fans and brands book video or voice calls with you. Set your hours and prices, approve every request, and get paid — all from one link.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <button onClick={() => nav('/signup')} className="btn h-10 rounded-md bg-[#3F3F46] px-5 text-[13px] text-white hover:bg-ink">Get Started</button>
            <a href="#features" className="btn h-10 rounded-md border border-line bg-white px-5 text-[13px] text-[#3F3F46] hover:bg-zinc-50">Learn More</a>
          </div>
          <div id="features"><HeroPreview /></div>
        </section>
      </div>

      {open && <AuthModal onClose={() => nav('/')} />}
    </div>
  )
}
