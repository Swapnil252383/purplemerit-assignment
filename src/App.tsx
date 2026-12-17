import { useState } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom'
import { session, StoreProvider, useStore } from './store'
import { Toasts } from './components/ui'
import AppLayout, { PlaceholderPage } from './components/AppLayout'
import Landing from './pages/Landing'
import WebsitePreview from './pages/WebsitePreview'
import Bookings from './pages/Bookings'
import Availability from './pages/Availability'

function Root() {
  return (
    <>
      <Outlet />
      <Toasts />
    </>
  )
}

function RequireAuth() {
  const { user } = useStore()
  if (user) return <Outlet />
  return <Navigate to={session.justLoggedOut ? '/' : '/login'} replace />
}

function PublicOnly() {
  const { user } = useStore()
  // Only bounce users who were already signed in when they landed here;
  // the auth modal routes freshly signed-in users itself (e.g. to onboarding).
  const [signedInOnArrival] = useState(!!user)
  if (!user) session.justLoggedOut = false
  return signedInOnArrival ? <Navigate to="/bookings" replace /> : <Landing />
}

const placeholders: [string, string][] = [
  ['home', 'Home'], ['messages', 'Messages'], ['analytics', 'Analytics'], ['brands', 'Brands & Work'],
  ['dm-automation', 'DM Automation'], ['scheduling', 'Scheduling Posts'], ['wallet', 'Wallet & Earnings'], ['learn', 'Learn & Earn'],
]

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: '/', element: <PublicOnly /> },
      { path: '/login', element: <PublicOnly /> },
      { path: '/signup', element: <PublicOnly /> },
      {
        element: <RequireAuth />,
        children: [
          { path: '/onboarding/website', element: <WebsitePreview /> },
          {
            element: <AppLayout />,
            children: [
              { path: '/bookings', element: <Bookings /> },
              { path: '/bookings/availability', element: <Availability /> },
              ...placeholders.map(([p, t]) => ({ path: '/' + p, element: <PlaceholderPage title={t} /> })),
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  )
}
