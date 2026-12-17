import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { AlertTriangle, ImageIcon, Plus, User as UserIcon } from 'lucide-react'
import { ErrorText, Modal, Spinner } from '../components/ui'
import type { User } from '../store'
import { TAKEN_USERNAMES } from './accounts'
import { Shell } from './AuthModal'

const MAX = 5 * 1024 * 1024

export default function ProfileStep({ identity, onDone }: { identity: { email?: string; phone?: string }; onDone: (u: User) => void }) {
  const guess = identity.email?.split('@')[0].split(/[._]/)[0] ?? ''
  const [first, setFirst] = useState(guess ? guess[0].toUpperCase() + guess.slice(1) : '')
  const [last, setLast] = useState('')
  const [username, setUsername] = useState('')
  const [photo, setPhoto] = useState<string>()
  const [raw, setRaw] = useState<string>()
  const [photoErr, setPhotoErr] = useState('')
  const [userErr, setUserErr] = useState('')
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const slug = username.trim().toLowerCase()
  const complete = first.trim() && last.trim() && slug
  const suggestions = [`${slug}.${last.trim().toLowerCase() || 'official'}`, `${slug}_${(last.trim()[0] || 'x').toLowerCase()}`, `its${slug}`]

  const pick = (f?: File) => {
    if (!f) return
    if (!/image\/(png|jpe?g)/.test(f.type)) {
      setPhotoErr('That file type isn’t supported. Please use a PNG or JPG.')
      return
    }
    if (f.size > MAX) {
      setPhotoErr('This file is too large. Please use a PNG or JPG under 5MB.')
      return
    }
    setPhotoErr('')
    const reader = new FileReader()
    reader.onload = () => setRaw(String(reader.result))
    reader.onerror = () => setFailed(true)
    reader.readAsDataURL(f)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!photo) return setPhotoErr('A profile photo is required')
    if (!/^[a-z0-9._]{3,24}$/.test(slug)) return setUserErr('Use 3–24 letters, numbers, dots or underscores.')
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    setLoading(false)
    if (TAKEN_USERNAMES.includes(slug)) return setUserErr('This username is already taken.')
    onDone({ ...identity, firstName: first.trim(), lastName: last.trim(), username: slug, photo })
  }

  return (
    <Shell>
      <form onSubmit={submit} className="px-8 pb-8 pt-9" noValidate>
        <h2 className="text-center text-[24px] font-bold tracking-tight">Complete your profile</h2>
        <p className="mt-2 text-center text-[13px] text-[#52525B]">This is how fans will see you.</p>

        <div className="mt-6 flex flex-col items-center">
          <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
          {photo ? (
            <>
              <img src={photo} alt="Profile" className="h-[72px] w-[72px] rounded-full object-cover" />
              <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 text-[12px] font-medium text-[#3F3F46] underline underline-offset-2 hover:text-ink">Replace Photo</button>
            </>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} aria-label="Upload profile photo" className={`relative flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#E4E4E7] transition hover:bg-[#D4D4D8] ${photoErr ? 'ring-2 ring-red-400' : ''}`}>
              <UserIcon size={28} className="text-[#71717A]" strokeWidth={1.6} />
              <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-ink text-white"><Plus size={11} strokeWidth={3} /></span>
            </button>
          )}
          {photoErr && <ErrorText>{photoErr}</ErrorText>}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div>
            <label className="text-[12px] text-[#3F3F46]" htmlFor="fn">First Name</label>
            <input id="fn" className="input mt-1.5" placeholder="First name" value={first} onChange={(e) => setFirst(e.target.value)} />
          </div>
          <div>
            <label className="text-[12px] text-[#3F3F46]" htmlFor="ln">Last Name</label>
            <input id="ln" className="input mt-1.5" placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} />
          </div>
        </div>
        <div className="mt-4">
          <label className="text-[12px] text-[#3F3F46]" htmlFor="un">Username</label>
          <input id="un" className={`input mt-1.5 ${userErr ? 'input-error' : ''}`} placeholder="Choose a username" value={username} onChange={(e) => { setUsername(e.target.value.replace(/\s/g, '')); setUserErr('') }} autoCapitalize="none" />
          {userErr && (
            <>
              <ErrorText>{userErr}</ErrorText>
              {userErr.includes('taken') && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] text-[#71717A]">
                  Try:
                  {suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => { setUsername(s); setUserErr('') }} className="rounded-full bg-zinc-100 px-2.5 py-1 text-[12px] text-ink hover:bg-zinc-200">{s}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        <p className="mt-4 text-center text-[12px] text-[#71717A]">creators.app/{slug || 'username'}</p>

        <button
          type="submit"
          disabled={!complete || loading}
          className={`btn mt-4 h-11 w-full text-white disabled:bg-[#E4E4E7] disabled:text-[#A1A1AA] ${photoErr && !photo ? 'bg-[#8E8E93]' : photo ? 'bg-brand hover:bg-[#4A1FF0]' : 'bg-ink hover:bg-black'}`}
        >
          {loading ? <Spinner /> : 'Continue'}
        </button>
      </form>

      <CropModal src={raw} onCancel={() => setRaw(undefined)} onError={() => { setRaw(undefined); setFailed(true) }} onSave={(d) => { setPhoto(d); setRaw(undefined); setPhotoErr('') }} />

      <Modal open={failed} onClose={() => setFailed(false)} className="w-full max-w-[340px] p-6" z={60}>
        <h3 className="text-center text-[17px] font-semibold">Upload failed</h3>
        <p className="mt-1.5 text-center text-[12px] text-[#71717A]">Check your connection and try again.</p>
        <div className="mt-5 flex aspect-square flex-col items-center justify-center rounded-xl bg-chip">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white"><AlertTriangle size={18} /></span>
          <p className="mt-2 text-[12px] font-medium text-[#3F3F46]">Upload failed</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button className="btn h-10 text-[13px] text-[#3F3F46] hover:bg-zinc-50" onClick={() => setFailed(false)}>Cancel</button>
          <button className="btn h-10 bg-ink text-[13px] text-white hover:bg-black" onClick={() => { setFailed(false); fileRef.current?.click() }}>Try Again</button>
        </div>
      </Modal>
    </Shell>
  )
}

const S = 292 // crop stage size
const C = 216 // crop circle diameter

function CropModal({ src, onCancel, onSave, onError }: { src?: string; onCancel: () => void; onSave: (dataUrl: string) => void; onError: () => void }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)

  useEffect(() => {
    setImg(null); setZoom(1); setPos({ x: 0, y: 0 })
    if (!src) return
    const i = new Image()
    i.onload = () => setImg(i)
    i.onerror = onError
    i.src = src
  }, [src]) // eslint-disable-line react-hooks/exhaustive-deps

  const base = img ? Math.max(S / img.width, S / img.height) : 1
  const scale = base * zoom
  const clamp = (p: { x: number; y: number }, z = scale) => {
    if (!img) return p
    const mx = Math.max(0, (img.width * z - C) / 2)
    const my = Math.max(0, (img.height * z - C) / 2)
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) }
  }

  const down = (e: PointerEvent) => { (e.target as Element).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y } }
  const move = (e: PointerEvent) => { const d = drag.current; if (d) setPos(clamp({ x: d.px + e.clientX - d.x, y: d.py + e.clientY - d.y })) }

  const save = () => {
    if (!img) return
    const out = 320
    const cv = document.createElement('canvas')
    cv.width = cv.height = out
    const ctx = cv.getContext('2d')!
    const left = S / 2 + pos.x - (img.width * scale) / 2
    const top = S / 2 + pos.y - (img.height * scale) / 2
    ctx.drawImage(img, ((S - C) / 2 - left) / scale, ((S - C) / 2 - top) / scale, C / scale, C / scale, 0, 0, out, out)
    onSave(cv.toDataURL('image/jpeg', 0.9))
  }

  return (
    <Modal open={!!src} onClose={onCancel} className="w-full max-w-[340px] p-6" z={60}>
      <h3 className="text-center text-[17px] font-semibold">Crop your photo</h3>
      <p className="mx-auto mt-1.5 max-w-[260px] text-center text-[11px] leading-relaxed text-[#71717A]">For best results, use a PNG or JPG image at least 300 × 300px.</p>
      <div
        className="relative mx-auto mt-4 cursor-grab touch-none overflow-hidden rounded-lg bg-zinc-200 active:cursor-grabbing"
        style={{ width: S, height: S }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
      >
        {img ? (
          <img
            src={src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
            style={{ width: img.width * scale, height: img.height * scale, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }}
          />
        ) : (
          <div className="flex h-full items-center justify-center"><Spinner className="text-zinc-500" /></div>
        )}
        <div className="pointer-events-none absolute left-1/2 top-1/2 rounded-full border-2 border-white" style={{ width: C, height: C, transform: 'translate(-50%,-50%)', boxShadow: '0 0 0 999px rgba(0,0,0,.45)' }} />
      </div>
      <div className="mt-4 flex items-center gap-3 px-1 text-[#52525B]">
        <ImageIcon size={13} />
        <input type="range" min={1} max={3} step={0.01} value={zoom} aria-label="Zoom" onChange={(e) => { const z = +e.target.value; setZoom(z); setPos((p) => clamp(p, base * z)) }} className="h-1 flex-1 cursor-pointer accent-ink" />
        <ImageIcon size={17} />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button className="btn h-10 text-[13px] text-[#3F3F46] hover:bg-zinc-50" onClick={onCancel}>Cancel</button>
        <button className="btn h-10 bg-ink text-[13px] text-white hover:bg-black disabled:opacity-50" disabled={!img} onClick={save}>Save Photo</button>
      </div>
    </Modal>
  )
}
