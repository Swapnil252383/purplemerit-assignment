# Creators.app — Login & Bookings flows

Frontend implementation of the PurpleMerit Full Stack Developer assignment (Figma: *Assignment*), built with **React 19 + TypeScript + Vite + Tailwind CSS + React Router**.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Deploy (Vercel)
1. Push this repo to GitHub.
2. On vercel.com → **Add New → Project** → import the repo. Vercel auto-detects Vite (build `npm run build`, output `dist`).
3. Deploy. `vercel.json` already rewrites all routes to `index.html` so deep links like `/bookings/availability` work. (Netlify/Render: `public/_redirects` is included.)

## What's implemented

### 01 — Creator Registration & Login
| Screen (Figma) | Route / state |
|---|---|
| Landing Page — Lo-Fi | `/` |
| 3a Sign in or Sign up (email) + Invalid email error | `/login` or `/signup` |
| 3a Sign in via Phone → 3e OTP Verification (+ incorrect code error, resend timer, paste support) | “Use Mobile Number” |
| 3b Enter password (existing account) + Incorrect password error, show/hide | existing email |
| 3b-recovery-1 Reset password → 3b-recovery-2 Check your inbox | “Forgot password?” |
| 3c Create password (new account) + Weak password error | new email |
| Complete your profile (empty / filled / photo required / file too large / username taken with suggestions) | after sign-up |
| Crop your photo (drag to pan, zoom slider, real canvas crop) + Upload failed | upload a photo |
| 3g Your Website (Preview + Customize) — live colour & font switching | `/onboarding/website` |

### Bookings
| Screen (Figma) | Where |
|---|---|
| C0 First-time intro (hero + get started) | `/bookings` before setup |
| C5 Availability (weekly hours, multiple ranges, inline time editor, validation, copy hours popover, unavailable days, booking rules, barter) | `/bookings/availability` |
| Pricing tab (video/voice, duration, price, earnings) | Pricing tab |
| C40 Saving… → C40b Changes saved toast | Save availability |
| C41 Unsaved changes modal (also browser-leave guard) | leave with unsaved edits |
| C1 Bookings landing (stats, Fans/Brands tabs, requests, upcoming, next call card, AI agent, booking link) | `/bookings` after setup |
| C23 Fan request side panel | “View details” |
| C36 Decline modal (reasons, message, send booking link) → C32 After decline + refund toast with Undo | Decline |
| Accept → moves to Upcoming (with Undo) | Accept |
| C49 Upcoming call ⋯ menu, cancel call, Cancel all upcoming calls | Upcoming list |
| C48 / C50 Join window opens 10 min before → Join now / Live | Next call card & Upcoming |
| C51 / C51b Any-page upcoming-call & call-started notifications → call room | any non-Bookings page |

## Demo data
* Existing account: **aanya@example.com** / **Password@123** (any other password shows the “Incorrect password” state).
* Any other valid email creates a new account. Accounts you create are remembered (localStorage) so you can log in again.
* Phone login: any 10-digit number; any 6-digit OTP works except **000000** (shows the error state).
* Username **aanya** (also admin, test, creator) is taken → shows suggestions.
* The demo “next call” with Kabir Singh starts ~10 minutes after you load the app, so the join window and notifications appear within about 30 seconds.
* Log out from the account menu (bottom of the sidebar) to reset everything.

All data is mocked client-side; state persists in `localStorage`.

## Structure
```
src/
  auth/        AuthModal (all sign-in steps), ProfileStep (profile + crop), mock accounts
  components/  AppLayout (sidebar, notifications, call room), shared UI (Modal, Toasts, Avatar…)
  pages/       Landing, WebsitePreview, Bookings, Availability
  store.tsx    App state (context + localStorage)
```
