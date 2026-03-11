import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { MobileNav } from './MobileNav'

const PAGE_TITLES = {
  '/':                    'Dashboard',
  '/poultry':             'Poultry Tracker',
  '/pos':                 'POS Terminal',
  '/pos/reconciliation':  'Daily Reconciliation',
  '/ledger':              'Financial Ledger',
  '/dispatch':            'Hub Dispatch',
  '/locations':           'Location Manager',
  '/calculator':          'Business Calculator',
}

export function RootLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  const title = Object.entries(PAGE_TITLES)
    .sort((a, b) => b[0].length - a[0].length)
    .find(([path]) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path)))?.[1]
    || 'Mr. Chicken OS'

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      {/* Sidebar: hidden on mobile, icons-only on md, full on lg */}
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />

      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Topbar pageTitle={title} />
        {/* pb-16 reserves space for mobile bottom nav */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <MobileNav />
    </div>
  )
}
