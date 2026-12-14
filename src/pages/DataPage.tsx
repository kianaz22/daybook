import { useState } from 'react'
import { useDaybook } from '../contexts/DaybookProvider'
import {
  MAX_CUSTOM_SCALES,
  clearAllUserData,
  createCustomScale,
  deleteCustomScale,
  updateCustomScale,
} from '../lib/daybookApi'
import { exportCsvEntries, exportJsonBackup } from '../lib/export'
import { importLegacyLocalData } from '../lib/localMigration'

export function DataPage() {
  const { dailyEntries, timelineEvents, customScales, refresh } = useDaybook()
  const [scaleLabel, setScaleLabel] = useState('')
  const [scaleLow, setScaleLow] = useState('Low')
  const [scaleHigh, setScaleHigh] = useState('High')
  const [editingScaleId, setEditingScaleId] = useState<string | null>(null)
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
        <h2 className="section-title">Your scales</h2>
        <p className="text-sm text-muted">
          Extra five-step check-ins, just for you. They appear on Today, Calendar,
          and Trends. Up to {MAX_CUSTOM_SCALES}.
        </p>
        {customScales.length > 0 && (
          <ul className="space-y-2">
            {customScales.map((scale) => (
              <li
                key={scale.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm"
              >
                <span>
                  {scale.label}{' '}
                  <span className="text-muted">
                    ({scale.lowLabel} → {scale.highLabel})
                  </span>
                </span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    className="btn-ghost text-sm"
                    onClick={() => {
                      setEditingScaleId(scale.id)
                      setScaleLabel(scale.label)
                      setScaleLow(scale.lowLabel)
                      setScaleHigh(scale.highLabel)
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost text-sm text-danger"
                    onClick={() =>
                      void run(async () => {
                        if (!confirm(`Remove “${scale.label}”? Past values stay in backups but the scale leaves Today.`))
                          return
                        await deleteCustomScale(scale.id)
                        await refresh()
                      }, 'Scale removed.')
                    }
                  >
                    Remove
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="space-y-2 rounded-xl border border-line bg-surface p-4">
          <p className="text-sm font-medium">
            {editingScaleId ? 'Edit scale' : 'Add a scale'}
          </p>
          <label className="block space-y-1">
            <span className="label">Name</span>
            <input
              className="field"
              value={scaleLabel}
              onChange={(e) => setScaleLabel(e.target.value)}
              placeholder="e.g. Brain fog, irritability, hope"
            />
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="label">Low end (1)</span>
              <input
                className="field"
                value={scaleLow}
                onChange={(e) => setScaleLow(e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className="label">High end (10)</span>
              <input
                className="field"
                value={scaleHigh}
                onChange={(e) => setScaleHigh(e.target.value)}
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-primary"
              disabled={busy || !scaleLabel.trim()}
              onClick={() =>
                void run(async () => {
                  if (editingScaleId) {
                    await updateCustomScale(editingScaleId, {
                      label: scaleLabel,
                      lowLabel: scaleLow,
                      highLabel: scaleHigh,
                    })
                  } else {
                    await createCustomScale({
                      label: scaleLabel,
                      lowLabel: scaleLow,
                      highLabel: scaleHigh,
                    })
                  }
                  await refresh()
                  setScaleLabel('')
                  setScaleLow('Low')
                  setScaleHigh('High')
                  setEditingScaleId(null)
                }, editingScaleId ? 'Scale updated.' : 'Scale added.')
              }
            >
              {editingScaleId ? 'Save scale' : 'Add scale'}
            </button>
            {editingScaleId && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setEditingScaleId(null)
                  setScaleLabel('')
                  setScaleLow('Low')
                  setScaleHigh('High')
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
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