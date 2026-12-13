import { useState } from 'react'
import { useDaybook } from '../contexts/DaybookProvider'
import { clearAllUserData } from '../lib/daybookApi'
import { exportCsvEntries, exportJsonBackup } from '../lib/export'
import { importLegacyLocalData } from '../lib/localMigration'

export function DataPage() {
  const { dailyEntries, timelineEvents, refresh } = useDaybook()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function run(action: () => Promise<void>, ok: string) {
    setBusy(true)
    setMessage('')
    try {
      await action()
      setMessage(ok)
    } catch {
      setMessage('Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  async function handleClear() {
    const ok = confirm(
      'Permanently delete all Daybook data in your account? Export a backup first if you might need it.',
    )
    if (!ok) return
    const typed = prompt('Type DELETE to confirm:')
    if (typed !== 'DELETE') {
      setMessage('Clear cancelled.')
      return
    }
    await run(async () => {
      await clearAllUserData()
      await refresh()
    }, 'All cloud data deleted for your account.')
  }

  async function handleLegacyImport() {
    setBusy(true)
    setMessage('')
    try {
      const result = await importLegacyLocalData()
      await refresh()
      if (result.entries === 0 && result.timeline === 0) {
        setMessage('No older local Daybook data found in this browser.')
      } else {
        setMessage(
          `Imported ${result.entries} entries and ${result.timeline} timeline events.`,
        )
      }
    } catch {
      setMessage('Import failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl tracking-tight">Data</h1>
        <p className="text-sm text-muted">
          Your journal is stored in your private Supabase database. Export
          anytime for your own backup.
        </p>
      </div>

      <section className="rounded-xl border border-line bg-surface p-4 space-y-1">
        <p className="text-sm">
          <span className="text-muted">Daily entries:</span>{' '}
          {dailyEntries.length}
        </p>
        <p className="text-sm">
          <span className="text-muted">Timeline events:</span>{' '}
          {timelineEvents.length}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Export</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-primary"
            disabled={busy}
            onClick={() =>
              void run(exportJsonBackup, 'JSON backup downloaded.')
            }
          >
            Export JSON backup
          </button>
          <button
            type="button"
            className="btn-ghost border border-line"
            disabled={busy}
            onClick={() =>
              void run(exportCsvEntries, 'CSV export downloaded.')
            }
          >
            Export CSV
          </button>
        </div>
        <p className="text-xs text-muted">
          JSON is a full lossless backup. CSV is for spreadsheets and light
          analysis.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Import</h2>
        <button
          type="button"
          className="btn-ghost border border-line"
          disabled={busy}
          onClick={() => void handleLegacyImport()}
        >
          Import from old local storage
        </button>
        <p className="text-xs text-muted">
          One-time migration if you used Daybook before cloud sync on this
          device.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Delete</h2>
        <button
          type="button"
          className="btn-ghost border border-danger/30 text-danger"
          disabled={busy}
          onClick={() => void handleClear()}
        >
          Delete all data in my account
        </button>
      </section>

      {message && (
        <p className="text-sm text-muted" aria-live="polite">
          {message}
        </p>
      )}

      <section className="space-y-2 border-t border-line pt-6">
        <h2 className="section-title">About</h2>
        <p className="text-sm text-muted leading-relaxed">
          Daybook is a personal journal for observing mood, clarity, energy,
          symptoms, and life context over time. It is not a medical device, not
          a diagnostic tool, and it does not recommend treatment or medication
          changes.
        </p>
        <p className="text-sm text-muted leading-relaxed">
          Sign-in is required. Row-level security in the database ensures each
          account can only access its own rows. Do not share your password.
        </p>
      </section>
    </div>
  )
}