import type { ScaleValue } from '../db/types'
import type { ScaleSteps } from '../lib/metrics'

interface ScaleInputProps {
  id: string
  label: string
  steps: ScaleSteps
  value: ScaleValue
  onChange: (value: ScaleValue) => void
}

export function ScaleInput({
  id,
  label,
  steps,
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
      <div className="flex gap-1.5" role="radiogroup" aria-label={label}>
        {steps.map((step, i) => {
          const n = (i + 1) as 1 | 2 | 3 | 4 | 5
          const selected = value === n
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={selected}
              id={i === 0 ? id : undefined}
              className={[
                'min-h-11 flex-1 rounded-md px-1 py-1.5 text-center text-[11px] leading-tight transition sm:text-xs',
                selected
                  ? 'bg-accent text-white'
                  : 'bg-surface-2 text-ink hover:bg-surface-3',
              ].join(' ')}
              onClick={() => onChange(n)}
            >
              {step}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
