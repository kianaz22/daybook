import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { AuthProvider } from './contexts/AuthProvider'
import { DaybookProvider } from './contexts/DaybookProvider'
import { CalendarPage } from './pages/CalendarPage'
import { DataPage } from './pages/DataPage'
import { LoginPage } from './pages/LoginPage'
import { TimelinePage } from './pages/TimelinePage'
import { TodayPage } from './pages/TodayPage'

const TrendsPage = lazy(() =>
  import('./pages/TrendsPage').then((m) => ({ default: m.TrendsPage })),
)

function PageFallback() {
  return <p className="text-muted">Loading…</p>
}

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={routerBasename || undefined}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<DaybookProvider />}>
              <Route element={<Layout />}>
                <Route index element={<TodayPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route
                  path="trends"
                  element={
                    <Suspense fallback={<PageFallback />}>
                      <TrendsPage />
                    </Suspense>
                  }
                />
                <Route path="timeline" element={<TimelinePage />} />
                <Route path="data" element={<DataPage />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}