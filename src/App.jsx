import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { RootLayout } from './layouts/RootLayout'
import { LoginPage } from './pages/auth/LoginPage'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { Dashboard } from './pages/Dashboard'
import { PoultryTracker } from './pages/poultry/PoultryTracker'
import { BatchDetail } from './pages/poultry/BatchDetail'
import { POSTerminal } from './pages/pos/POSTerminal'
import { Reconciliation } from './pages/pos/Reconciliation'
import { FinancialLedger } from './pages/ledger/FinancialLedger'
import { HubDispatch } from './pages/dispatch/HubDispatch'
import { LocationManager } from './pages/locations/LocationManager'
import { LocationDetail } from './pages/locations/LocationDetail'
import { Calculator } from './pages/calculator/Calculator'
import { NotFound } from './pages/NotFound'

const protect = (element) => <ProtectedRoute>{element}</ProtectedRoute>

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: protect(<RootLayout />),
    children: [
      { index: true,                     element: <Dashboard /> },
      { path: 'poultry',                 element: <PoultryTracker /> },
      { path: 'poultry/:batchId',        element: <BatchDetail /> },
      { path: 'pos',                     element: <POSTerminal /> },
      { path: 'pos/reconciliation',      element: <Reconciliation /> },
      { path: 'ledger',                  element: <FinancialLedger /> },
      { path: 'dispatch',               element: <HubDispatch /> },
      { path: 'locations',               element: <LocationManager /> },
      { path: 'locations/:locationId',   element: <LocationDetail /> },
      { path: 'calculator',              element: <Calculator /> },
      { path: '*',                       element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
