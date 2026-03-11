import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Bird, ShoppingCart, ClipboardCheck,
  BookOpen, Truck, MapPin, Calculator, LogOut, User, MoreHorizontal, X
} from 'lucide-react'
import useAuthStore from '../store/useAuthStore'
import useAppStore from '../store/useAppStore'

const ALL_NAV = [
  { label: 'Dashboard',  icon: LayoutDashboard, path: '/',                  roles: ['superadmin'] },
  { label: 'Poultry',    icon: Bird,            path: '/poultry',            roles: ['superadmin'] },
  { label: 'POS',        icon: ShoppingCart,    path: '/pos',                roles: ['superadmin', 'attendant'] },
  { label: 'Reconcile',  icon: ClipboardCheck,  path: '/pos/reconciliation', roles: ['superadmin', 'attendant'] },
  { label: 'Ledger',     icon: BookOpen,        path: '/ledger',             roles: ['superadmin'] },
  { label: 'Dispatch',   icon: Truck,           path: '/dispatch',           roles: ['superadmin'] },
  { label: 'Locations',  icon: MapPin,          path: '/locations',          roles: ['superadmin'] },
  { label: 'Calculator', icon: Calculator,      path: '/calculator',         roles: ['superadmin'] },
]

const PRIMARY_SUPERADMIN = ['/', '/pos', '/ledger', '/poultry']
const PRIMARY_ATTENDANT  = ['/pos', '/pos/reconciliation']

export function MobileNav() {
  const { user, logout } = useAuthStore()
  const { locations }    = useAppStore()
  const [open, setOpen]  = useState(false)
  const location         = useLocation()
  const role             = user?.role || 'attendant'

  const allAllowed = ALL_NAV.filter((n) => n.roles.includes(role))

  // Add attendant's own location
  const attendantLoc = user?.locationId ? locations.find((l) => l.id === user.locationId) : null
  const allFinal = (role === 'attendant' && attendantLoc)
    ? [...allAllowed, { label: attendantLoc.name, icon: MapPin, path: `/locations/${user.locationId}`, roles: ['attendant'] }]
    : allAllowed

  const primaryPaths = role === 'attendant' ? PRIMARY_ATTENDANT : PRIMARY_SUPERADMIN
  const primaryItems = allFinal.filter((n) => primaryPaths.includes(n.path))
  const moreItems    = allFinal.filter((n) => !primaryPaths.includes(n.path))

  const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border flex pb-safe md:hidden">
        {primaryItems.map(({ label, icon: Icon, path }) => (
          <NavLink key={path} to={path} onClick={() => setOpen(false)} className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5">
            {({ isActive: a }) => (
              <>
                <Icon size={18} className={a ? 'text-white' : 'text-muted'} strokeWidth={a ? 2 : 1.5} />
                <span className={`text-[10px] ${a ? 'text-white font-medium' : 'text-muted'}`}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
        {moreItems.length > 0 && (
          <button onClick={() => setOpen(true)} className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5">
            <MoreHorizontal size={18} className={open ? 'text-white' : 'text-muted'} />
            <span className={`text-[10px] ${open ? 'text-white font-medium' : 'text-muted'}`}>More</span>
          </button>
        )}
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative bg-surfaceAlt border-t border-border rounded-t-xl p-4 pb-safe">
            <div className="w-8 h-0.5 bg-border rounded-full mx-auto mb-4" />

            {user && (
              <div className="flex items-center gap-2.5 p-3 bg-surface rounded-lg border border-border mb-4">
                <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <User size={14} className="text-accent" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{user.name}</p>
                  <p className="text-xs text-muted">{user.role === 'superadmin' ? 'Super Admin' : 'Attendant'}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-4 gap-2 mb-4">
              {moreItems.map(({ label, icon: Icon, path }) => (
                <NavLink key={path} to={path} onClick={() => setOpen(false)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-colors ${
                    isActive(path) ? 'border-white/15 bg-white/8 text-white' : 'border-border bg-surface text-muted'
                  }`}
                >
                  <Icon size={18} strokeWidth={1.5} />
                  <span className="text-[10px] font-medium text-center leading-tight">{label}</span>
                </NavLink>
              ))}
            </div>

            <button
              onClick={() => { logout(); setOpen(false) }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border text-muted hover:text-danger hover:border-danger/20 transition-colors text-sm"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </>
  )
}
