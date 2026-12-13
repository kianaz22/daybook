import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { clearAllData, db } from '../db'
import { exportCsvEntries, exportJsonBackup } from '../lib/export'

export function DataPage() {
  const entryCount =
    useLiveQuery(() => db.dailyEntries.count(), []) ?? 0
  const eventCount =
    useLiveQuery(() => db.timelineEvents.count(), []) ?? 0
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
      'Permanently delete all Daybook data on this device? This cannot be undone. Export a backup first if you might need it.',
    )
    if (!ok) return
    const typed = prompt('Type DELETE to confirm:')
    if (typed !== 'DELETE') {
      setMessage('Clear cancelled.')
      return
    }
    await run(clearAllData, 'All local data cleared.')
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl tracking-tight">Data</h1>
        <p className="text-sm text-muted">
          Your journal stays on this device. Export whenever you want a backup.
        </p>
      </div>

      <section className="rounded-xl border border-line bg-surface p-4 space-y-1">
        <p className="text-sm">
          <span className="text-muted">Daily entries:</span> {entryCount}
        </p>
        <p className="text-sm">
          <span className="text-muted">Timeline events:</span> {eventCount}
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
        <h2 className="section-title">Delete</h2>
        <button
          type="button"
          className="btn-ghost border border-danger/30 text-danger"
          disabled={busy}
          onClick={() => void handleClear()}
        >
          Clear all data on this device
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
          Data is stored locally in your browser (IndexedDB). Nothing is sent to
          a server by this app. Clearing site data in your browser will also
          remove your journal unless you have exported a backup.
        </p>
      </section>
    </div>
  )
}
