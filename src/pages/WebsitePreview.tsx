import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ImageIcon, Link2, Lock, MessageCircle, Sparkles, Star } from 'lucide-react'
import { Avatar } from '../components/ui'
import { useStore } from '../store'

const COLORS = [
  { name: 'Purple', hex: '#5B2EFF' },
  { name: 'Charcoal', hex: '#18181B' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Red', hex: '#EF4444' },
]
const FONTS = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']

export default function WebsitePreview() {
  const nav = useNavigate()
  const { user } = useStore()
  const [color, setColor] = useState(COLORS[0])
  const [font, setFont] = useState(FONTS[0])
  const name = user ? `${user.firstName} ${user.lastName}` : 'Maya Chen'
  const slug = user?.username ?? 'aanya'

  return (
    <div className="min-h-full bg-white px-6 py-12">
      <div className="mx-auto max-w-[1080px]">
        <h1 className="text-center text-[22px] font-semibold tracking-tight">Here’s your website</h1>
        <p className="mt-1.5 text-center text-[13px] text-[#71717A]">Preview and customize the look — you can always change this later.</p>

        <div className="mt-9 grid gap-5 lg:grid-cols-[1fr_360px]">
          {/* Browser mock */}
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <div className="flex items-center gap-2 border-b border-line bg-[#F4F4F5] px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D4D4D8]" /><span className="h-2.5 w-2.5 rounded-full bg-[#D4D4D8]" /><span className="h-2.5 w-2.5 rounded-full bg-[#D4D4D8]" />
              <span className="ml-3 flex items-center gap-1.5 rounded-md bg-white px-3 py-1 text-[11px] text-[#52525B]"><Lock size={10} />creators.app/{slug}</span>
            </div>
            <div className="h-[460px] overflow-y-auto no-scrollbar" style={{ fontFamily: `'${font}', Inter, sans-serif` }}>
              <div className="flex items-center justify-between border-b border-line px-5 py-3 text-[11px]">
                <div className="flex gap-4"><span className="font-semibold" style={{ color: color.hex }}>Home</span><span className="text-[#71717A]">Exclusive</span></div>
                <div className="flex items-center gap-3"><span className="text-[#52525B]">Log in</span><span className="rounded-md px-3 py-1 text-white" style={{ background: color.hex }}>Join</span></div>
              </div>
              <div className="grid grid-cols-[170px_1fr_160px] gap-4 p-4">
                <div className="space-y-3">
                  <div className="overflow-hidden rounded-xl border border-line">
                    <div className="h-16" style={{ background: `linear-gradient(135deg, ${color.hex}, ${color.hex}88)` }} />
                    <div className="-mt-7 flex flex-col items-center px-3 pb-3 text-center">
                      <div className="rounded-full border-2 border-white"><Avatar name={name} src={user?.photo} size={52} /></div>
                      <p className="mt-1.5 text-[12px] font-semibold">{name}</p>
                      <p className="mt-1 text-[9px] leading-snug text-[#71717A]">Wellness creator · morning routines, mindful movement &amp; honest reviews.</p>
                      <div className="mt-2.5 grid w-full grid-cols-2 gap-1.5">
                        <span className="rounded-md py-1 text-[9px] font-medium text-white" style={{ background: color.hex }}>Send Message</span>
                        <span className="rounded-md border border-line py-1 text-[9px]">Contact</span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-line p-3">
                    <p className="text-[10px] font-semibold">Highlights</p>
                    <div className="mt-2 grid grid-cols-4 gap-1">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-square rounded-full bg-zinc-100" />)}</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex gap-1.5 text-[9px]">
                    {['All', 'Members Only', 'Public'].map((t, i) => <span key={t} className={`rounded-full px-2.5 py-1 ${i === 0 ? 'text-white' : 'bg-zinc-100 text-[#52525B]'}`} style={i === 0 ? { background: color.hex } : undefined}>{t}</span>)}
                  </div>
                  {[0, 1].map((k) => (
                    <div key={k} className="rounded-xl border border-line p-2.5">
                      <div className="grid h-32 grid-cols-3 grid-rows-2 gap-1">
                        <div className="col-span-2 row-span-2 flex items-center justify-center rounded-md bg-zinc-100"><ImageIcon size={14} className="text-zinc-400" /></div>
                        <div className="flex items-center justify-center rounded-md bg-zinc-100"><Lock size={11} className="text-zinc-400" /></div>
                        <div className="flex items-center justify-center rounded-md bg-zinc-200 text-[10px] font-semibold text-zinc-600">{k ? '' : '+3'}</div>
                      </div>
                      <p className="mt-2 text-[10px] font-medium">{k ? 'Studio vlog — behind the scenes' : 'Sunday reset vlog — what my routine looks like'}</p>
                      <p className="text-[9px] text-[#A1A1AA]">2 days ago</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <div className="rounded-xl p-3 text-white" style={{ background: `linear-gradient(160deg, ${color.hex}, #1E1B4B)` }}>
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[8px]">● Live Q&amp;A</span>
                    <p className="mt-2 text-[11px] font-semibold leading-snug">Live Q&amp;A: Building a Slow Morning Routine</p>
                    <span className="mt-2 inline-block rounded bg-white px-2 py-1 text-[8px] font-medium text-ink">Set reminder</span>
                  </div>
                  <div className="rounded-xl border border-line p-2.5">
                    <p className="text-[10px] font-semibold">Subscriptions</p>
                    {[['Community', 199], ['Inner Circle', 599]].map(([n, p]) => (
                      <div key={n} className="mt-2 rounded-lg border border-line p-2">
                        <p className="text-[9px] text-[#71717A]">{n}</p>
                        <p className="text-[11px] font-semibold">₹{p}<span className="text-[8px] font-normal text-[#A1A1AA]">/mo</span></p>
                        <span className="mt-1.5 block rounded py-1 text-center text-[8px] text-white" style={{ background: color.hex }}>Subscribe</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Customize */}
          <div className="space-y-4">
            <div className="card p-5">
              <h2 className="text-[15px] font-semibold">Make it yours</h2>
              <p className="mt-1 text-[12px] text-[#71717A]">Pick a look for your site. You can change this anytime.</p>
              <p className="mt-5 text-[12px] font-medium text-[#52525B]">Color</p>
              <div className="mt-2.5 flex gap-4">
                {COLORS.map((c) => (
                  <button key={c.name} onClick={() => setColor(c)} className="flex flex-col items-center gap-1.5" aria-pressed={c.name === color.name}>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ring-offset-2 transition ${c.name === color.name ? 'ring-2 ring-ink' : ''}`} style={{ background: c.hex }}>
                      {c.name === color.name && <Check size={14} className="text-white" />}
                    </span>
                    <span className="text-[10px] text-[#71717A]">{c.name}</span>
                  </button>
                ))}
              </div>
              <p className="mt-5 text-[12px] font-medium text-[#52525B]">Font</p>
              <div className="mt-2.5 space-y-2">
                {FONTS.map((f) => (
                  <button key={f} onClick={() => setFont(f)} className={`flex h-10 w-full items-center gap-3 rounded-lg border px-3 text-left text-[13px] transition ${f === font ? 'border-ink bg-zinc-50' : 'border-transparent bg-zinc-100 hover:bg-zinc-200/70'}`} style={{ fontFamily: `'${f}'` }}>
                    <span className="font-semibold">Aa</span>{f}
                  </button>
                ))}
              </div>
            </div>
            <div className="card space-y-3 p-5 text-[12px] text-[#3F3F46]">
              <p className="flex items-center gap-2.5"><Star size={14} className="text-[#71717A]" />Post exclusive content for your subscribers</p>
              <p className="flex items-center gap-2.5"><MessageCircle size={14} className="text-[#71717A]" />Sell memberships &amp; one-off unlocks</p>
              <p className="flex items-center gap-2.5"><Link2 size={14} className="text-[#71717A]" />Replace every other bio link with this one</p>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <button onClick={() => nav('/bookings')} className="btn h-11 px-5 text-white" style={{ background: color.hex }}><Sparkles size={15} />Complete Building the Website</button>
          <button onClick={() => nav('/bookings')} className="btn-outline px-5">Skip to Dashboard</button>
        </div>
      </div>
    </div>
  )
}
