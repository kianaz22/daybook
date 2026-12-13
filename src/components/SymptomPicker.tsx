import type { SymptomKey, SymptomSeverity } from '../db/types'
import { SYMPTOM_OPTIONS } from '../lib/symptoms'

export interface SymptomDraft {
  symptomKey: SymptomKey
  severity: SymptomSeverity
  note: string
  label?: string
}

interface SymptomPickerProps {
  value: SymptomDraft[]
  onChange: (next: SymptomDraft[]) => void
}

const SEVERITIES: { value: Exclude<SymptomSeverity, null>; label: string }[] = [
  { value: 'mild', label: 'Mild' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'severe', label: 'Severe' },
]

export function SymptomPicker({ value, onChange }: SymptomPickerProps) {
  const selected = new Map(value.map((s) => [s.symptomKey, s]))

  function toggle(key: SymptomKey) {
    if (selected.has(key)) {
      onChange(value.filter((s) => s.symptomKey !== key))
      return
    }
    onChange([
      ...value,
      { symptomKey: key, severity: null, note: '', label: '' },
    ])
  }

  function update(key: SymptomKey, patch: Partial<SymptomDraft>) {
    onChange(
      value.map((s) => (s.symptomKey === key ? { ...s, ...patch } : s)),
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {SYMPTOM_OPTIONS.map((opt) => {
          const active = selected.has(opt.key)
          return (
            <button
              key={opt.key}
              type="button"
              aria-pressed={active}
              className={[
                'rounded-full border px-3 py-1.5 text-sm transition',
                active
                  ? 'border-accent bg-accent/10 text-accent-ink'
                  : 'border-line bg-surface text-ink hover:border-accent/40',
              ].join(' ')}
              onClick={() => toggle(opt.key)}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {value.map((s) => {
        const label =
          SYMPTOM_OPTIONS.find((o) => o.key === s.symptomKey)?.label ??
          s.symptomKey
        return (
          <div
            key={s.symptomKey}
            className="space-y-2 rounded-lg border border-line bg-surface-2 p-3"
          >
            <p className="text-sm font-medium text-ink">{label}</p>
            <div className="flex flex-wrap gap-2">
              {SEVERITIES.map((sev) => (
                <button
                  key={sev.value}
                  type="button"
                  className={[
                    'rounded-md px-2.5 py-1 text-xs transition',
                    s.severity === sev.value
                      ? 'bg-accent text-white'
                      : 'bg-surface text-muted hover:text-ink',
                  ].join(' ')}
                  onClick={() =>
                    update(s.symptomKey, {
                      severity: s.severity === sev.value ? null : sev.value,
                    })
                  }
                >
                  {sev.label}
                </button>
              ))}
            </div>
            {s.symptomKey === 'other' && (
              <input
                className="field"
                placeholder="Describe other symptom"
                value={s.label ?? ''}
                onChange={(e) =>
                  update(s.symptomKey, { label: e.target.value })
                }
              />
            )}
            <input
              className="field"
              placeholder="Optional note"
              value={s.note}
              onChange={(e) => update(s.symptomKey, { note: e.target.value })}
            />
          </div>
        )
      })}
    </div>
  )
}
