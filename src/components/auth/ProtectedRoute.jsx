import { Navigate, useLocation } from 'react-router-dom'
import useAuthStore, { canAccess } from '../../store/useAuthStore'
import useAppStore from '../../store/useAppStore'

export function ProtectedRoute({ children }) {
  const user         = useAuthStore((s) => s.user)
  const setActiveLoc = useAppStore((s) => s.setActiveLocation)
  const location     = useLocation()

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Auto-set active location for attendants on mount
  if (user.role === 'attendant' && user.locationId) {
    setActiveLoc(user.locationId)
  }

  if (!canAccess(user, location.pathname)) {
    // Attendants land on their location page if they have one, else POS
    const fallback = user.locationId ? `/locations/${user.locationId}` : '/pos'
    return <Navigate to={fallback} replace />
  }

  return children
}
