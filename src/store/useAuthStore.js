import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Each attendant is bound to a specific location
const USERS = {
  'superadmin@email.com': {
    email: 'superadmin@email.com',
    role: 'superadmin',
    name: 'Super Admin',
    locationId: null,
  },
  'attendant@email.com': {
    email: 'attendant@email.com',
    role: 'attendant',
    name: 'Attendant',
    locationId: 'loc_highlevel',
  },
  'highlevel@email.com': {
    email: 'highlevel@email.com',
    role: 'attendant',
    name: 'Highlevel Staff',
    locationId: 'loc_highlevel',
  },
  'wurukum@email.com': {
    email: 'wurukum@email.com',
    role: 'attendant',
    name: 'Wurukum Staff',
    locationId: 'loc_wurukum',
  },
}

/**
 * Determine if a user can access a given pathname.
 * Superadmin: all routes.
 * Attendant: POS routes + their own location detail page.
 */
export const canAccess = (user, pathname) => {
  if (!user) return false
  if (user.role === 'superadmin') return true

  // Attendant base routes
  if (pathname === '/pos') return true
  if (pathname.startsWith('/pos/')) return true

  // Attendant can view their own location page
  if (user.locationId && pathname === `/locations/${user.locationId}`) return true

  return false
}

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      error: null,

      login: (email, _password) => {
        const trimmed = email.trim().toLowerCase()
        const found   = USERS[trimmed]
        if (!found) {
          set({ error: 'Unrecognised email. Please check and try again.' })
          return false
        }
        set({ user: found, error: null })
        return true
      },

      logout: () => set({ user: null, error: null }),
      clearError: () => set({ error: null }),
    }),
    { name: 'mr-chicken-auth' }
  )
)

export default useAuthStore
