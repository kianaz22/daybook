import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthProvider'

type Mode = 'signin' | 'signup' | 'reset'

export function LoginPage() {
  const { user, loading, authConfigured, signInWithEmail, signUpWithEmail, resetPassword } =
    useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!authConfigured) {
    return (
      <div className="mx-auto max-w-md space-y-3 px-4 py-12">
        <h1 className="font-display text-2xl">Daybook</h1>
        <p className="text-sm text-muted">Supabase env vars are not configured.</p>
      </div>
    )
  }

  if (!loading && user) {
    return <Navigate to={from} replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      if (mode === 'reset') {
        const { error: err } = await resetPassword(email)
        if (err) setError(err)
        else setMessage('Check your email for a password reset link.')
        return
      }

      if (mode === 'signup') {
        const { error: err, needsConfirmation } = await signUpWithEmail(
          email,
          password,
        )
        if (err) setError(err)
        else if (needsConfirmation)
          setMessage('Confirm your email, then sign in.')
        else setMessage('Account created.')
        return
      }

      const { error: err } = await signInWithEmail(email, password)
      if (err) setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <div className="space-y-2 text-center">
        <h1 className="font-display text-3xl tracking-tight">Daybook</h1>
        <p className="text-sm text-muted">
          Sign in to sync your journal securely across devices.
        </p>
      </div>

      <form
        onSubmit={(e) => void onSubmit(e)}
        className="mt-8 space-y-4 rounded-xl border border-line bg-surface p-5"
      >
        <label className="block space-y-1">
          <span className="label">Email</span>
          <input
            type="email"
            autoComplete="email"
            required
            className="field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        {mode !== 'reset' && (
          <label className="block space-y-1">
            <span className="label">Password</span>
            <input
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              minLength={8}
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}

        {error && <p className="text-sm text-danger">{error}</p>}
        {message && <p className="text-sm text-muted">{message}</p>}

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {mode === 'signin' && 'Sign in'}
          {mode === 'signup' && 'Create account'}
          {mode === 'reset' && 'Send reset link'}
        </button>

        <p className="text-center text-xs text-muted">
          {mode === 'signin' && (
            <>
              No account?{' '}
              <button
                type="button"
                className="text-accent-ink underline-offset-2 hover:underline"
                onClick={() => setMode('signup')}
              >
                Sign up
              </button>
              {' · '}
              <button
                type="button"
                className="text-accent-ink underline-offset-2 hover:underline"
                onClick={() => setMode('reset')}
              >
                Forgot password
              </button>
            </>
          )}
          {mode !== 'signin' && (
            <button
              type="button"
              className="text-accent-ink underline-offset-2 hover:underline"
              onClick={() => setMode('signin')}
            >
              Back to sign in
            </button>
          )}
        </p>
      </form>

      <p className="mt-6 text-center text-xs text-muted leading-relaxed">
        This is a personal journal, not a medical device.{' '}
        <Link to="/" className="text-accent-ink underline-offset-2 hover:underline">
          Home
        </Link>
      </p>
    </div>
  )
}