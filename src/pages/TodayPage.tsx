import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { SaveStatus } from '../components/SaveStatus'
import { ScaleInput } from '../components/ScaleInput'
import {
  SymptomPicker,
  type SymptomDraft,
} from '../components/SymptomPicker'
import { useDaybook } from '../contexts/DaybookProvider'
import {
  getEntryByDate,
  getSymptomsForEntry,
  upsertEntryWithSymptoms,
} from '../lib/daybookApi'
import { createBlankEntry, type DailyEntry, type ScaleValue } from '../db/types'
import { formatDisplayDate, todayIsoDate } from '../lib/dates'
import { CORE_METRICS, EXTRA_METRICS } from '../lib/metrics'

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

function sleepHoursToMinutes(hours: string): number | null {
  if (!hours.trim()) return null
  const n = Number(hours)
  if (Number.isNaN(n) || n < 0) return null
  return Math.round(n * 60)
}

function minutesToSleepHours(minutes: number | null): string {
  if (minutes == null) return ''
  return String(Math.round((minutes / 60) * 10) / 10)
}

export function TodayPage() {
  const { refresh, customScales } = useDaybook()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const dateParam = params.get('date')
  const entryDate = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ? dateParam
    : todayIsoDate()

  const [entry, setEntry] = useState<DailyEntry>(() =>
    createBlankEntry(entryDate),
  )
  const [symptoms, setSymptoms] = useState<SymptomDraft[]>([])
  const [sleepHours, setSleepHours] = useState('')
  const [showMoreScales, setShowMoreScales] = useState(false)
  const [showLifestyle, setShowLifestyle] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saveStatus, setSaveStatus] = useState<SaveState>('idle')
  const [dirty, setDirty] = useState(false)
  const autosaveTimer = useRef<number | null>(null)
  const skipAutosave = useRef(true)

  const load = useCallback(async (date: string) => {
    setLoading(true)
    skipAutosave.current = true
    try {
      const existing = await getEntryByDate(date)
      if (existing) {
        setEntry(existing)
        setSleepHours(minutesToSleepHours(existing.sleepDurationMinutes))
        setShowMoreScales(
          existing.emotionalStability != null ||
            existing.interest != null ||
            existing.motivation != null ||
            Object.values(existing.customValues ?? {}).some((v) => v != null),
        )
        setShowLifestyle(
          Object.values(existing.lifestyle).some((v) => !!v?.trim()),
        )
        if (existing.id != null) {
          const rows = await getSymptomsForEntry(existing.id)
          setSymptoms(
            rows.map((r) => ({
              symptomKey: r.symptomKey,
              severity: r.severity,
              note: r.note,
              label: r.label,
            })),
          )
        } else {
          setSymptoms([])
        }
      } else {
        setEntry(createBlankEntry(date))
        setSymptoms([])
        setSleepHours('')
        setShowMoreScales(false)
        setShowLifestyle(false)
      }
      setDirty(false)
      setSaveStatus('idle')
    } finally {
      setLoading(false)
      window.setTimeout(() => {
        skipAutosave.current = false
      }, 0)
    }
  }, [])

  useEffect(() => {
    void load(entryDate)
  }, [entryDate, load])

  const save = useCallback(async () => {
    setSaveStatus('saving')
    try {
      const payload: DailyEntry = {
        ...entry,
        entryDate,
        sleepDurationMinutes: sleepHoursToMinutes(sleepHours),
      }
      await upsertEntryWithSymptoms(
        payload,
        symptoms.map((s) => ({
          symptomKey: s.symptomKey,
          severity: s.severity,
          note: s.note,
          label: s.label,
        })),
      )
      setDirty(false)
      setSaveStatus('saved')
      await refresh()
      const refreshed = await getEntryByDate(entryDate)
      if (refreshed) setEntry(refreshed)
    } catch {
      setSaveStatus('error')
    }
  }, [entry, entryDate, sleepHours, symptoms, refresh])

  useEffect(() => {
    if (skipAutosave.current || !dirty || loading) return
    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current)
    autosaveTimer.current = window.setTimeout(() => {
      void save()
    }, 900)
    return () => {
      if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current)
    }
  }, [dirty, entry, symptoms, sleepHours, loading, save])

  function patchEntry(patch: Partial<DailyEntry>) {
    setEntry((prev) => ({ ...prev, ...patch }))
    setDirty(true)
    setSaveStatus('idle')
  }

  function setScale(key: keyof DailyEntry, value: ScaleValue) {
    patchEntry({ [key]: value } as Partial<DailyEntry>)
  }

  function setCustomScale(id: string, value: ScaleValue) {
    patchEntry({
      customValues: { ...entry.customValues, [id]: value },
    })
  }

  function onDateChange(next: string) {
    navigate(next === todayIsoDate() ? '/' : `/?date=${next}`)
  }

  if (loading) {
    return <p className="text-muted">Loading…</p>
  }

  const isToday = entryDate === todayIsoDate()

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="font-display text-2xl tracking-tight">
          {isToday ? 'Today' : formatDisplayDate(entryDate)}
        </h1>
        <p className="text-sm text-muted">
          Observe without scoring yourself. Skip anything you don’t want to
          answer.
        </p>
        <label className="block space-y-1">
          <span className="label">Date</span>
          <input
            type="date"
            className="field max-w-xs"
            value={entryDate}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </label>
      </section>

      <section className="space-y-5">
        <h2 className="section-title">Check-in</h2>
        {CORE_METRICS.map((m) => (
          <ScaleInput
            key={m.key}
            id={`scale-${m.key}`}
            label={m.label}
            low={m.low}
            high={m.high}
            value={entry[m.key]}
            onChange={(v) => setScale(m.key, v)}
          />
        ))}

        {customScales.map((scale) => (
          <ScaleInput
            key={scale.id}
            id={`scale-custom-${scale.id}`}
            label={scale.label}
            low={scale.lowLabel}
            high={scale.highLabel}
            value={entry.customValues?.[scale.id] ?? null}
            onChange={(v) => setCustomScale(scale.id, v)}
          />
        ))}

        <button
          type="button"
          className="text-sm text-accent-ink underline-offset-2 hover:underline"
          onClick={() => setShowMoreScales((v) => !v)}
        >
          {showMoreScales ? 'Hide extra scales' : 'More scales'}
        </button>

        {showMoreScales && (
          <div className="space-y-5 border-t border-line pt-5">
            {EXTRA_METRICS.map((m) => (
              <ScaleInput
                key={m.key}
                id={`scale-${m.key}`}
                label={m.label}
                low={m.low}
                high={m.high}
                value={entry[m.key]}
                onChange={(v) => setScale(m.key, v)}
              />
            ))}
          </div>
        )}
        <p className="text-xs text-muted">
          Track something extra? Add a custom scale on{' '}
          <Link to="/data" className="text-accent-ink underline-offset-2 hover:underline">
            Data
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Symptoms</h2>
        <p className="text-sm text-muted">
          Optional. Record what you notice — not a cause or diagnosis.
        </p>
        <SymptomPicker
          value={symptoms}
          onChange={(next) => {
            setSymptoms(next)
            setDirty(true)
            setSaveStatus('idle')
          }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Sleep</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="label">Hours slept</span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              max={24}
              step={0.5}
              className="field"
              placeholder="e.g. 7.5"
              value={sleepHours}
              onChange={(e) => {
                setSleepHours(e.target.value)
                setDirty(true)
                setSaveStatus('idle')
              }}
            />
          </label>
          <div>
            <ScaleInput
              id="sleep-quality"
              label="Sleep quality"
              low="Poor"
              high="Restful"
              value={entry.sleepQuality}
              onChange={(v) => setScale('sleepQuality', v)}
            />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">What stood out today?</h2>
        <textarea
          className="field min-h-28 resize-y"
          placeholder="Optional — a sentence or two is enough."
          value={entry.reflection}
          onChange={(e) => patchEntry({ reflection: e.target.value })}
        />
      </section>

      <section className="space-y-3">
        <button
          type="button"
          className="text-sm text-accent-ink underline-offset-2 hover:underline"
          onClick={() => setShowLifestyle((v) => !v)}
        >
          {showLifestyle ? 'Hide optional context' : 'Optional context'}
        </button>
        {showLifestyle && (
          <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
            {(
              [
                ['alcohol', 'Alcohol'],
                ['cannabis', 'Cannabis'],
                ['nicotine', 'Nicotine'],
                ['exercise', 'Exercise / movement'],
                ['social', 'Social interaction'],
                ['medicationNote', 'Medication note for today'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block space-y-1">
                <span className="label">{label}</span>
                <input
                  className="field"
                  value={entry.lifestyle[key] ?? ''}
                  onChange={(e) =>
                    patchEntry({
                      lifestyle: {
                        ...entry.lifestyle,
                        [key]: e.target.value,
                      },
                    })
                  }
                  placeholder="Optional"
                />
              </label>
            ))}
            <p className="text-xs text-muted">
              Dose changes belong on the Timeline so they stay visible across
              weeks.
            </p>
          </div>
        )}
      </section>

      <div className="flex items-center gap-4 sticky bottom-4 rounded-xl border border-line bg-page/95 p-3 shadow-sm backdrop-blur">
        <button type="button" className="btn-primary" onClick={() => void save()}>
          Save
        </button>
        <SaveStatus status={saveStatus} />
        {dirty && saveStatus === 'idle' && (
          <span className="text-sm text-muted">Unsaved changes</span>
        )}
      </div>
    </div>
  )
}
