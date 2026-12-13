import { addMonths, format, isSameMonth, subMonths } from 'date-fns'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDaybook } from '../contexts/DaybookProvider'
import type { DailyEntry, MetricKey } from '../db/types'
import { monthGridDays, todayIsoDate } from '../lib/dates'
import {
  CORE_METRICS,
  EXTRA_METRICS,
  getMetricValue,
  metricIntensity,
} from '../lib/metrics'

const METRIC_OPTIONS = [...CORE_METRICS, ...EXTRA_METRICS]

export function CalendarPage() {
  const { dailyEntries: entries, customScales, loading } = useDaybook()
  const [month, setMonth] = useState(() => new Date())
  const [metric, setMetric] = useState<MetricKey>('mood')
  const metricOptions = [
    ...METRIC_OPTIONS,
    ...customScales.map((s) => ({
      key: `c:${s.id}` as MetricKey,
      label: s.label,
    })),
  ]

  const byDate = useMemo(() => {
    const map = new Map<string, DailyEntry>()
    for (const e of entries) map.set(e.entryDate, e)
    return map
  }, [entries])

  const days = monthGridDays(month)
  const today = todayIsoDate()

  if (loading && entries.length === 0) {
    return <p className="text-muted">Loading…</p>
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl tracking-tight">Calendar</h1>
        <p className="text-sm text-muted">
          Empty days are just empty — nothing to catch up on.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setMonth((m) => subMonths(m, 1))}
            aria-label="Previous month"
          >
            ←
          </button>
          <p className="min-w-36 text-center font-medium">
            {format(month, 'MMMM yyyy')}
          </p>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            aria-label="Next month"
          >
            →
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">Tint by</span>
          <select
            className="field py-1.5"
            value={metric}
            onChange={(e) => setMetric(e.target.value as MetricKey)}
          >
            {metricOptions.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const iso = format(day, 'yyyy-MM-dd')
          const inMonth = isSameMonth(day, month)
          const entry = byDate.get(iso)
          const value = entry ? getMetricValue(entry, metric) : null
          const intensity = metricIntensity(value, metric)
          const isToday = iso === today

          return (
            <Link
              key={iso}
              to={iso === today ? '/' : `/?date=${iso}`}
              className={[
                'relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition',
                inMonth ? 'text-ink' : 'text-muted/40',
                isToday ? 'ring-2 ring-accent/50' : '',
                entry ? 'hover:ring-1 hover:ring-accent/30' : 'hover:bg-surface-2',
              ].join(' ')}
              style={
                entry
                  ? {
                      backgroundColor: `rgba(90, 110, 90, ${0.08 + intensity * 0.35})`,
                    }
                  : undefined
              }
              title={
                entry
                  ? value != null
                    ? `${iso}: ${value}/10`
                    : `${iso}: entry`
                  : iso
              }
            >
              <span>{format(day, 'd')}</span>
              {entry && (
                <span className="mt-0.5 h-1 w-1 rounded-full bg-accent/70" />
              )}
            </Link>
          )
        })}
      </div>

      <p className="text-xs text-muted">
        Deeper tint reflects a higher value on the selected scale. It is not a
        good/bad score.
      </p>

      {entries.length === 0 && (
        <p className="text-sm text-muted">
          No entries yet.{' '}
          <Link to="/" className="text-accent-ink underline-offset-2 hover:underline">
            Write today’s check-in
          </Link>
          .
        </p>
      )}
    </div>
  )
}