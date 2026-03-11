import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Bird, ShoppingCart, ClipboardCheck,
  BookOpen, Truck, MapPin, ChevronLeft, ChevronRight,
  Calculator, LogOut, User, ChevronDown
} from 'lucide-react'
import useAuthStore from '../store/useAuthStore'
import useAppStore from '../store/useAppStore'

const ALL_NAV = [
  { label: 'Dashboard',      icon: LayoutDashboard, path: '/',                  roles: ['superadmin'] },
  { label: 'Poultry',        icon: Bird,            path: '/poultry',            roles: ['superadmin'] },
  { label: 'POS Terminal',   icon: ShoppingCart,    path: '/pos',                roles: ['superadmin', 'attendant'] },
  { label: 'Reconciliation', icon: ClipboardCheck,  path: '/pos/reconciliation', roles: ['superadmin', 'attendant'] },
  { label: 'Ledger',         icon: BookOpen,        path: '/ledger',             roles: ['superadmin'] },
  { label: 'Hub Dispatch',   icon: Truck,           path: '/dispatch',           roles: ['superadmin'] },
  { label: 'Locations',      icon: MapPin,          path: '/locations',          roles: ['superadmin'] },
  { label: 'Calculator',     icon: Calculator,      path: '/calculator',         roles: ['superadmin'] },
]

export function Sidebar({ collapsed, onToggle }) {
  const location  = useLocation()
  const { user, logout } = useAuthStore()
  const { locations }    = useAppStore()
  const role = user?.role || 'attendant'

  // For attendant: show their location link instead of full Locations nav
  const navItems = ALL_NAV.filter((item) => item.roles.includes(role))

  // Add attendant's own location page
  const attendantLocation = user?.locationId
    ? locations.find((l) => l.id === user.locationId)
    : null
  const attendantNavItems = attendantLocation
    ? [...navItems, { label: attendantLocation.name, icon: MapPin, path: `/locations/${user.locationId}`, roles: ['attendant'] }]
    : navItems

  const finalNav = role === 'attendant' ? attendantNavItems : navItems

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const iconOnly = collapsed

  return (
    <aside className={`
      hidden md:flex flex-col bg-surface border-r border-border
      transition-all duration-200 ease-in-out flex-shrink-0
      ${iconOnly ? 'w-14' : 'md:w-14 lg:w-52'}
    `}>
      {/* Wordmark */}
      <div className={`flex items-center h-12 border-b border-border px-3 gap-2.5 ${iconOnly ? 'md:justify-center' : 'md:justify-center lg:justify-start'}`}>
        <div className="w-6 h-6 rounded bg-accent flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[10px] font-bold tracking-tight">MC</span>
        </div>
        <span className={`text-sm font-semibold text-white ${iconOnly ? 'hidden' : 'hidden lg:inline'}`}>
          Mr. Chicken
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 px-2 space-y-0.5 overflow-y-auto">
        {finalNav.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            title={label}
            className={`
              flex items-center rounded-md transition-colors text-sm
              ${iconOnly ? 'md:justify-center md:px-2 md:py-2' : 'md:justify-center md:px-2 md:py-2 lg:justify-start lg:gap-2.5 lg:px-3 lg:py-2'}
              ${isActive(path)
                ? 'bg-white/8 text-white'
                : 'text-muted hover:text-white hover:bg-white/5'
              }
            `}
          >
            <Icon size={15} className="flex-shrink-0" />
            <span className={`font-medium ${iconOnly ? 'hidden' : 'hidden lg:inline'}`}>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="p-2 border-t border-border">
        {user && !iconOnly && (
          <div className={`flex items-center gap-2 px-2 py-1.5 mb-1 ${iconOnly ? 'hidden' : 'hidden lg:flex'}`}>
            <div className="w-6 h-6 rounded-full bg-accent/15 flex items-center justify-center flex-shrink-0">
              <User size={11} className="text-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-white truncate">{user.name}</p>
              <p className="text-[10px] text-muted capitalize">{user.role === 'superadmin' ? 'Super Admin' : 'Attendant'}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          title="Sign out"
          className={`w-full flex items-center rounded-md py-2 text-muted hover:text-danger hover:bg-white/5 transition-colors text-sm
            ${iconOnly ? 'md:justify-center md:px-2' : 'md:justify-center md:px-2 lg:justify-start lg:gap-2 lg:px-3'}`}
        >
          <LogOut size={14} className="flex-shrink-0" />
          <span className={`${iconOnly ? 'hidden' : 'hidden lg:inline'}`}>Sign Out</span>
        </button>
        <button
          onClick={onToggle}
          className="w-full hidden lg:flex items-center justify-center py-2 rounded-md text-muted hover:text-white hover:bg-white/5 transition-colors"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>
    </aside>
  )
}
