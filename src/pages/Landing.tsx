import { useNavigate, useLocation } from 'react-router-dom'
import AuthModal from '../auth/AuthModal'

export default function Landing() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const open = pathname === '/login' || pathname === '/signup'

  return (
    <div className="min-h-full bg-[#FAFAFA]">
      <div className={`transition duration-300 ${open ? 'pointer-events-none select-none blur-[6px]' : ''}`} aria-hidden={open}>
        <header className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
          <div className="h-[22px] w-[84px] rounded bg-[#D4D4D8]" />
          <nav className="hidden gap-8 text-[13px] text-[#71717A] md:flex">
            {['Nav 1', 'Nav 2', 'Nav 3', 'Nav 4'].map((n) => <a key={n} href="#" className="hover:text-ink">{n}</a>)}
          </nav>
          <div className="flex items-center gap-4">
            <button onClick={() => nav('/login')} className="text-[13px] font-medium text-[#3F3F46] hover:text-ink">Sign In</button>
            <button onClick={() => nav('/signup')} className="btn h-9 rounded-md bg-ink px-4 text-[13px] text-white hover:bg-black">Join as a Creator</button>
          </div>
        </header>

        <section className="mx-auto max-w-[1200px] px-6 pb-24 pt-16 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">Placeholder eyebrow text</p>
          <h1 className="mx-auto mt-4 max-w-[620px] text-[44px] font-bold leading-[1.15] tracking-tight text-[#3F3F46]">Lo-Fi Dummy Headline Goes Here</h1>
          <p className="mx-auto mt-5 max-w-[440px] text-[15px] leading-relaxed text-[#71717A]">
            Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <button onClick={() => nav('/signup')} className="btn h-10 rounded-md bg-[#3F3F46] px-5 text-[13px] text-white hover:bg-ink">Get Started</button>
            <button className="btn h-10 rounded-md border border-line bg-white px-5 text-[13px] text-[#3F3F46] hover:bg-zinc-50">Learn More</button>
          </div>
          <div className="mx-auto mt-14 flex aspect-[16/7] max-w-[900px] items-center justify-center rounded-md bg-[#E4E4E7] text-[11px] font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">
            Image placeholder
          </div>
        </section>
      </div>

      {open && <AuthModal onClose={() => nav('/')} />}
    </div>
  )
}
