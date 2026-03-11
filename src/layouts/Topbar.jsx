import { useState, useEffect } from 'react'
import { MapPin, ChevronDown } from 'lucide-react'
import useAppStore from '../store/useAppStore'
import useAuthStore from '../store/useAuthStore'

export function Topbar({ pageTitle }) {
  const { locations, activeLocationId, setActiveLocation } = useAppStore()
  const { user } = useAuthStore()
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const qsrLocations = locations.filter((l) => l.type === 'qsr')
  const isSuperAdmin = user?.role === 'superadmin'

  return (
    <header className="h-12 bg-surface border-b border-border flex items-center justify-between px-4 flex-shrink-0">
      <h1 className="text-sm font-medium text-white truncate mr-4">{pageTitle}</h1>

      <div className="flex items-center gap-4 flex-shrink-0">
        {/* Clock */}
        <span className="hidden sm:block font-mono text-xs text-muted tabular-nums">
          {time.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>

        {/* Location */}
        <div className="flex items-center gap-1.5">
          <MapPin size={12} className="text-muted flex-shrink-0" />
          {isSuperAdmin ? (
            <div className="relative">
              <select
                value={activeLocationId}
                onChange={(e) => setActiveLocation(e.target.value)}
                className="appearance-none bg-transparent border-0 text-xs text-white focus:outline-none cursor-pointer pr-4"
              >
                {qsrLocations.map((loc) => (
                  <option key={loc.id} value={loc.id} className="bg-surfaceAlt">{loc.name}</option>
                ))}
              </select>
              <ChevronDown size={10} className="absolute right-0 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
            </div>
          ) : (
            <span className="text-xs text-white">
              {locations.find((l) => l.id === activeLocationId)?.name}
            </span>
          )}
        </div>
      </div>
    </header>
  )
}
