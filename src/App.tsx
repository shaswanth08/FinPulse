import { Suspense, lazy } from 'react'
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { RouteFallback } from './components/layout/RouteFallback'
import { ToastProvider } from './components/ui/Toast'
import { AppProvider } from './store/app'
import { useApp } from './store/useApp'

/* Marketing + auth load eagerly — they are the entry surface. */
import Landing from './pages/marketing/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import VerifyOtp from './pages/auth/VerifyOtp'
import Onboarding from './pages/auth/Onboarding'
import Welcome from './pages/auth/Welcome'

/* App modules are code-split; each shows a skeleton while it loads. */
const Dashboard = lazy(() => import('./pages/app/Dashboard'))
const Sales = lazy(() => import('./pages/app/Sales'))
const Invoices = lazy(() => import('./pages/app/Invoices'))
const Expenses = lazy(() => import('./pages/app/Expenses'))
const Inventory = lazy(() => import('./pages/app/Inventory'))
const Suppliers = lazy(() => import('./pages/app/Suppliers'))
const Credit = lazy(() => import('./pages/app/Credit'))
const Loans = lazy(() => import('./pages/app/Loans'))
const Restocking = lazy(() => import('./pages/app/Restocking'))
const Market = lazy(() => import('./pages/app/Market'))
const Weather = lazy(() => import('./pages/app/Weather'))
const Festival = lazy(() => import('./pages/app/Festival'))
const Forecast = lazy(() => import('./pages/app/Forecast'))
const Risk = lazy(() => import('./pages/app/Risk'))
const Health = lazy(() => import('./pages/app/Health'))
const Recommendations = lazy(() => import('./pages/app/Recommendations'))
const Copilot = lazy(() => import('./pages/app/Copilot'))
const Simulator = lazy(() => import('./pages/app/Simulator'))
const Voice = lazy(() => import('./pages/app/Voice'))
const Reports = lazy(() => import('./pages/app/Reports'))
const Analytics = lazy(() => import('./pages/app/Analytics'))
const NotificationsPage = lazy(() => import('./pages/app/Notifications'))
const Settings = lazy(() => import('./pages/app/Settings'))
const Profile = lazy(() => import('./pages/app/Profile'))
const Sync = lazy(() => import('./pages/app/Sync'))
const QrCenter = lazy(() => import('./pages/app/QrCenter'))
const Help = lazy(() => import('./pages/app/Help'))

/** Sends unauthenticated visitors to sign-in, preserving nothing else. */
function RequireSession({ children }: { children: React.ReactNode }) {
  const { session } = useApp()
  if (!session.authenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify" element={<VerifyOtp />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/welcome" element={<Welcome />} />

      <Route
        path="/app"
        element={
          <RequireSession>
            <AppShell />
          </RequireSession>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="sales" element={<Sales />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="credit" element={<Credit />} />
        <Route path="loans" element={<Loans />} />
        <Route path="restocking" element={<Restocking />} />
        <Route path="market" element={<Market />} />
        <Route path="weather" element={<Weather />} />
        <Route path="festival" element={<Festival />} />
        <Route path="forecast" element={<Forecast />} />
        <Route path="risk" element={<Risk />} />
        <Route path="health" element={<Health />} />
        <Route path="recommendations" element={<Recommendations />} />
        <Route path="copilot" element={<Copilot />} />
        <Route path="simulator" element={<Simulator />} />
        <Route path="voice" element={<Voice />} />
        <Route path="reports" element={<Reports />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Profile />} />
        <Route path="sync" element={<Sync />} />
        <Route path="qr" element={<QrCenter />} />
        <Route path="help" element={<Help />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <Router>
          {/* App routes suspend inside AppShell so the chrome survives a route
              swap. This outer boundary is the safety net for anything lazy
              added outside the shell. */}
          <Suspense
            fallback={
              <div className="min-h-[100dvh] bg-canvas px-4 py-8 sm:px-6">
                <RouteFallback />
              </div>
            }
          >
            <AppRoutes />
          </Suspense>
        </Router>
      </ToastProvider>
    </AppProvider>
  )
}
