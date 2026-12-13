import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db } from '../db'
import type { TimelineCategory, TimelineEvent } from '../db/types'
import { formatDisplayDate, todayIsoDate } from '../lib/dates'

const CATEGORIES: { value: TimelineCategory; label: string }[] = [
  { value: 'medication', label: 'Medication' },
  { value: 'appointment', label: 'Appointment' },
  { value: 'life', label: 'Life event' },
  { value: 'routine', label: 'Routine change' },
  { value: 'other', label: 'Other' },
]

const emptyForm = () => ({
  eventDate: todayIsoDate(),
  category: 'medication' as TimelineCategory,
  title: '',
  details: '',
})

export function TimelinePage() {
  const events =
    useLiveQuery(
      () => db.timelineEvents.orderBy('eventDate').reverse().toArray(),
      [],
    ) ?? []

  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Add a short title.')
      return
    }
    setError('')
    const now = new Date().toISOString()

    if (editingId != null) {
      await db.timelineEvents.update(editingId, {
        ...form,
        title: form.title.trim(),
        details: form.details.trim(),
        updatedAt: now,
      })
    } else {
      await db.timelineEvents.add({
        ...form,
        title: form.title.trim(),
        details: form.details.trim(),
        createdAt: now,
        updatedAt: now,
      })
    }

    setForm(emptyForm())
    setEditingId(null)
  }

  function startEdit(event: TimelineEvent) {
    if (event.id == null) return
    setEditingId(event.id)
    setForm({
      eventDate: event.eventDate,
      category: event.category,
      title: event.title,
      details: event.details,
    })
    setError('')
  }

  async function remove(id: number) {
    if (!confirm('Delete this timeline event?')) return
    await db.timelineEvents.delete(id)
    if (editingId === id) {
      setEditingId(null)
      setForm(emptyForm())
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl tracking-tight">Timeline</h1>
        <p className="text-sm text-muted">
          Context for the weeks ahead — dose changes, appointments, life
          events. You write the meaning; the app does not.
        </p>
      </div>

      <form
        onSubmit={(e) => void submit(e)}
        className="space-y-3 rounded-xl border border-line bg-surface p-4"
      >
        <h2 className="section-title">
          {editingId != null ? 'Edit event' : 'Add event'}
        </h2>
        <label className="block space-y-1">
          <span className="label">Date</span>
          <input
            type="date"
            className="field max-w-xs"
            value={form.eventDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, eventDate: e.target.value }))
            }
            required
          />
        </label>
        <label className="block space-y-1">
          <span className="label">Category</span>
          <select
            className="field max-w-xs"
            value={form.category}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                category: e.target.value as TimelineCategory,
              }))
            }
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="label">Title</span>
          <input
            className="field"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="e.g. Reduced dose to 5mg"
          />
        </label>
        <label className="block space-y-1">
          <span className="label">Details</span>
          <textarea
            className="field min-h-20 resize-y"
            value={form.details}
            onChange={(e) =>
              setForm((f) => ({ ...f, details: e.target.value }))
            }
            placeholder="Optional"
          />
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">
            {editingId != null ? 'Update' : 'Add'}
          </button>
          {editingId != null && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setEditingId(null)
                setForm(emptyForm())
                setError('')
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="space-y-3">
        <h2 className="section-title">Events</h2>
        {events.length === 0 ? (
          <p className="text-sm text-muted">No timeline events yet.</p>
        ) : (
          <ul className="space-y-3">
            {events.map((event) => (
              <li
                key={event.id}
                className="rounded-xl border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">
                      {formatDisplayDate(event.eventDate)} ·{' '}
                      {CATEGORIES.find((c) => c.value === event.category)
                        ?.label ?? event.category}
                    </p>
                    <p className="mt-1 font-medium text-ink">{event.title}</p>
                    {event.details && (
                      <p className="mt-1 text-sm text-muted whitespace-pre-wrap">
                        {event.details}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn-ghost text-sm"
                      onClick={() => startEdit(event)}
                    >
                      Edit
                    </button>
                    {event.id != null && (
                      <button
                        type="button"
                        className="btn-ghost text-sm text-danger"
                        onClick={() => void remove(event.id!)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
