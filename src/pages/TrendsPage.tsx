import { eachDayOfInterval, format, parseISO } from 'date-fns'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts'
import { useDaybook } from '../contexts/DaybookProvider'
import type { DailyEntry, MetricKey } from '../db/types'
import { formatShortDate, rangeStart, todayIsoDate } from '../lib/dates'
import { CORE_METRICS, customMetricKey, getMetricValue } from '../lib/metrics'
import { symptomLabel } from '../lib/symptoms'

type RangeKey = 7 | 30 | 90 | 'all'

const RANGES: { key: RangeKey; label: string }[] = [
  { key: 7, label: '7 days' },
  { key: 30, label: '30 days' },
  { key: 90, label: '90 days' },
  { key: 'all', label: 'All' },
]

const LINE_COLORS = ['#5a6e5a', '#6b5a4e', '#4e5f6b', '#6b4e5a']

export function TrendsPage() {
  const [range, setRange] = useState<RangeKey>(30)
  const [selected, setSelected] = useState<MetricKey[]>([
    'mood',
    'anxiety',
    'energy',
  ])

  const {
    dailyEntries: entries,
    symptoms,
    timelineEvents: events,
    customScales,
    loading,
  } = useDaybook()

  const trendMetrics = useMemo(
    () => [
      ...CORE_METRICS,
      ...customScales.map((s) => ({
        key: customMetricKey(s.id),
        label: s.label,
      })),
    ],
    [customScales],
  )

  const earliest = entries[0]?.entryDate
  const start = rangeStart(range, earliest)
  const end = todayIsoDate()

  const filteredEntries = useMemo(
    () => entries.filter((e) => e.entryDate >= start && e.entryDate <= end),
    [entries, start, end],
  )

  const byDate = useMemo(() => {
    const map = new Map<string, DailyEntry>()
    for (const e of filteredEntries) map.set(e.entryDate, e)
    return map
  }, [filteredEntries])

  const chartData = useMemo(() => {
    if (!earliest && range === 'all') return []
    const from = parseISO(start)
    const to = parseISO(end)
    if (from > to) return []

    return eachDayOfInterval({ start: from, end: to }).map((day) => {
      const iso = format(day, 'yyyy-MM-dd')
      const entry = byDate.get(iso)
      const point: Record<string, string | number | null> = {
        date: iso,
        label: formatShortDate(iso),
      }
      for (const m of trendMetrics) {
        point[m.key] = entry ? getMetricValue(entry, m.key) : null
      }
      return point
    })
  }, [byDate, earliest, end, range, start, trendMetrics])

  const rolling = useMemo(() => {
    return chartData.map((point, idx) => {
      const window = chartData.slice(Math.max(0, idx - 6), idx + 1)
      const next: Record<string, string | number | null> = {
        date: point.date,
        label: point.label,
      }
      for (const m of selected) {
        const vals = window
          .map((p) => p[m])
          .filter((v): v is number => typeof v === 'number')
        next[m] = point[m]
        next[`${m}Avg`] =
          vals.length > 0
            ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) /
              10
            : null
      }
      return next
    })
  }, [chartData, selected])

  const filteredEvents = events.filter(
    (e) => e.eventDate >= start && e.eventDate <= end,
  )

  const symptomCounts = useMemo(() => {
    const entryIds = new Set(
      filteredEntries
        .map((e) => e.id)
        .filter((id): id is string => id != null),
    )
    const counts = new Map<string, number>()
    for (const s of symptoms) {
      if (!entryIds.has(s.entryId)) continue
      const label = symptomLabel(s.symptomKey, s.label)
      counts.set(label, (counts.get(label) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [symptoms, filteredEntries])

  function toggleMetric(key: MetricKey) {
    setSelected((prev) =>
      prev.includes(key)
        ? prev.length === 1
          ? prev
          : prev.filter((k) => k !== key)
        : [...prev, key],
    )
  }

  if (loading && entries.length === 0) {
    return <p className="text-muted">Loading…</p>
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl tracking-tight">Trends</h1>
        <p className="text-sm text-muted">
          Missing days stay blank. Lines do not invent values. Associations are
          exploratory, not causes.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <button
            key={String(r.key)}
            type="button"
            className={
              range === r.key ? 'btn-primary' : 'btn-ghost border border-line'
            }
            onClick={() => setRange(r.key)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {trendMetrics.map((m) => {
          const on = selected.includes(m.key)
          return (
            <button
              key={m.key}
              type="button"
              aria-pressed={on}
              className={[
                'rounded-full border px-3 py-1 text-sm',
                on
                  ? 'border-accent bg-accent/10 text-accent-ink'
                  : 'border-line text-muted',
              ].join(' ')}
              onClick={() => toggleMetric(m.key)}
            >
              {m.label}
            </button>
          )
        })}
      </div>

      {chartData.length === 0 || filteredEntries.length === 0 ? (
        <p className="text-sm text-muted">
          Not enough entries in this range yet.{' '}
          <Link to="/" className="text-accent-ink underline-offset-2 hover:underline">
            Add a check-in
          </Link>
          .
        </p>
      ) : (
        <div className="space-y-2 rounded-xl border border-line bg-surface p-3">
          <p className="px-1 text-xs text-muted">
            Solid = daily value · Dashed = 7-day average of available days
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rolling} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e0d8" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#6f6a63' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[1, 10]}
                  ticks={[1, 3, 5, 7, 10]}
                  tick={{ fontSize: 11, fill: '#6f6a63' }}
                />
                <Tooltip
                  contentStyle={{
                    background: '#faf8f5',
                    border: '1px solid #ddd6cb',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend />
                {filteredEvents.map((ev) => (
                  <ReferenceLine
                    key={`${ev.id}-${ev.eventDate}`}
                    x={formatShortDate(ev.eventDate)}
                    stroke="#a89880"
                    strokeDasharray="2 2"
                    label={{
                      value: '•',
                      position: 'top',
                      fill: '#6b5a4e',
                      fontSize: 12,
                    }}
                  />
                ))}
                {selected.map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={trendMetrics.find((m) => m.key === key)?.label}
                    stroke={LINE_COLORS[i % LINE_COLORS.length]}
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    connectNulls={false}
                  />
                ))}
                {selected.map((key, i) => (
                  <Line
                    key={`${key}-avg`}
                    type="monotone"
                    dataKey={`${key}Avg`}
                    name={`${trendMetrics.find((m) => m.key === key)?.label} (7d avg)`}
                    stroke={LINE_COLORS[i % LINE_COLORS.length]}
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                    connectNulls={false}
                    legendType="none"
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {filteredEvents.length > 0 && (
        <section className="space-y-2">
          <h2 className="section-title">Timeline markers in range</h2>
          <ul className="space-y-2">
            {filteredEvents.map((ev) => (
              <li key={ev.id} className="text-sm text-muted">
                <span className="font-medium text-ink">
                  {formatShortDate(ev.eventDate)}
                </span>
                {' — '}
                {ev.title}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="section-title">Symptom frequency</h2>
        {symptomCounts.length === 0 ? (
          <p className="text-sm text-muted">No symptoms logged in this range.</p>
        ) : (
          <ul className="space-y-2">
            {symptomCounts.map(([label, count]) => (
              <li
                key={label}
                className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-sm"
              >
                <span>{label}</span>
                <span className="text-muted">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
