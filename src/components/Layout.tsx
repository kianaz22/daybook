import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthProvider'

const links = [
  { to: '/', label: 'Today', end: true },
  { to: '/calendar', label: 'Calendar' },
  { to: '/trends', label: 'Trends' },
  { to: '/timeline', label: 'Timeline' },
  { to: '/data', label: 'Data' },
]

export function Layout() {
  const { user, signOut } = useAuth()

  return (
    <div className="min-h-dvh bg-page text-ink">
      <header className="border-b border-line bg-page/90 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3">
          <div>
            <p className="font-display text-xl tracking-tight text-ink">
              Daybook
            </p>
            <p className="text-xs text-muted truncate max-w-[12rem] sm:max-w-none">
              {user?.email ?? 'Signed in'}
            </p>
          </div>
          <button
            type="button"
            className="btn-ghost text-sm shrink-0"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </div>
        <nav
          className="mx-auto flex max-w-2xl gap-1 overflow-x-auto px-3 pb-2"
          aria-label="Main"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                [
                  'whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition',
                  isActive
                    ? 'bg-accent text-white'
                    : 'text-muted hover:bg-surface-2 hover:text-ink',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 pb-24">
        <Outlet />
      </main>
    </div>
  )
}
