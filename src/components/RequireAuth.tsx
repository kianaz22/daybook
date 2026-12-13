import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthProvider'

export function RequireAuth() {
  const { user, loading, authConfigured } = useAuth()
  const location = useLocation()

  if (!authConfigured) {
    return <SetupMessage />
  }

  if (loading) {
    return <p className="p-6 text-muted">Loading…</p>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

function SetupMessage() {
  return (
    <div className="mx-auto max-w-lg space-y-3 p-6">
      <h1 className="font-display text-2xl">Setup needed</h1>
      <p className="text-sm text-muted leading-relaxed">
        Add <code className="text-ink">VITE_SUPABASE_URL</code> and{' '}
        <code className="text-ink">VITE_SUPABASE_ANON_KEY</code> (see{' '}
        <code className="text-ink">.env.example</code>), run the SQL migration
        in <code className="text-ink">supabase/migrations</code>, then restart
        the dev server.
      </p>
    </div>
  )
}