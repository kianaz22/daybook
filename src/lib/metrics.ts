import type { BuiltInMetric, DailyEntry, MetricKey } from '../db/types'

export type ScaleSteps = readonly [string, string, string, string, string]

export const SCALE_MAX = 5

export const CORE_METRICS: {
  key: BuiltInMetric
  label: string
  steps: ScaleSteps
}[] = [
  {
    key: 'mood',
    label: 'Overall mood',
    steps: ['Very low', 'Low', 'Okay', 'High', 'Very high'],
  },
  {
    key: 'anxiety',
    label: 'Anxiety / tension',
    steps: ['Calm', 'Mild', 'Noticeable', 'Strong', 'Very tense'],
  },
  {
    key: 'mentalClarity',
    label: 'Mental clarity',
    steps: ['Foggy', 'Hazy', 'Mixed', 'Clearer', 'Clear'],
  },
  {
    key: 'energy',
    label: 'Energy',
    steps: ['Drained', 'Low', 'Steady', 'Good', 'Energized'],
  },
]

export const EXTRA_METRICS: {
  key: BuiltInMetric
  label: string
  steps: ScaleSteps
}[] = [
  {
    key: 'emotionalStability',
    label: 'Emotional stability',
    steps: ['Unsteady', 'Wobbly', 'Mixed', 'Settled', 'Steady'],
  },
  {
    key: 'interest',
    label: 'Interest / curiosity',
    steps: ['Flat', 'Dim', 'Neutral', 'Curious', 'Engaged'],
  },
  {
    key: 'motivation',
    label: 'Motivation',
    steps: ['None', 'Weak', 'Some', 'Solid', 'Strong'],
  },
]

export const SLEEP_QUALITY_STEPS: ScaleSteps = [
  'Rough',
  'Restless',
  'Okay',
  'Restful',
  'Deep',
]

/** Five steps for a custom scale that only has end labels. */
export function stepsFromEnds(lowLabel: string, highLabel: string): ScaleSteps {
  return [
    lowLabel.trim() || 'Low',
    'Toward lower',
    'In between',
    'Toward higher',
    highLabel.trim() || 'High',
  ]
}

export function customMetricKey(scaleId: string): MetricKey {
  return `c:${scaleId}`
}

export function isCustomMetric(key: MetricKey): key is `c:${string}` {
  return key.startsWith('c:')
}

export function customScaleId(key: MetricKey): string | null {
  return isCustomMetric(key) ? key.slice(2) : null
}

export function getMetricValue(entry: DailyEntry, key: MetricKey): number | null {
  if (isCustomMetric(key)) {
    const id = key.slice(2)
    const raw = entry.customValues?.[id]
    return typeof raw === 'number' ? raw : null
  }
  return entry[key]
}

/** Neutral intensity 0–1 for calendar tint. Higher value = deeper tint. */
export function metricIntensity(
  value: number | null,
  _metric: MetricKey,
): number {
  if (value == null) return 0
  return value / SCALE_MAX
}
