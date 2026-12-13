import type { ScaleValue } from '../db/types'

interface ScaleInputProps {
  id: string
  label: string
  low: string
  high: string
  value: ScaleValue
  onChange: (value: ScaleValue) => void
}

export function ScaleInput({
  id,
  label,
  low,
  high,
  value,
  onChange,
}: ScaleInputProps) {
  return (
    <fieldset className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <legend className="text-sm font-medium text-ink">{label}</legend>
        <button
          type="button"
          className="text-xs text-muted underline-offset-2 hover:underline"
          onClick={() => onChange(null)}
        >
          Skip
        </button>
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted">
        <span>{low}</span>
        <span>{high}</span>
      </div>
      <div className="flex gap-1.5" role="radiogroup" aria-label={label}>
        {Array.from({ length: 10 }, (_, i) => {
          const n = i + 1
          const selected = value === n
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={selected}
              id={n === 1 ? id : undefined}
              className={[
                'h-9 flex-1 rounded-md text-sm transition',
                selected
                  ? 'bg-accent text-white'
                  : 'bg-surface-2 text-ink hover:bg-surface-3',
              ].join(' ')}
              onClick={() => onChange(n)}
            >
              {n}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
