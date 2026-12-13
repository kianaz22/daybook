import type { BuiltInMetric, DailyEntry, MetricKey } from '../db/types'

export const CORE_METRICS: {
  key: BuiltInMetric
  label: string
  low: string
  high: string
}[] = [
  { key: 'mood', label: 'Overall mood', low: 'Very low', high: 'Very high' },
  {
    key: 'anxiety',
    label: 'Anxiety / tension',
    low: 'Calm',
    high: 'Very tense',
  },
  {
    key: 'mentalClarity',
    label: 'Mental clarity',
    low: 'Foggy',
    high: 'Clear',
  },
  { key: 'energy', label: 'Energy', low: 'Drained', high: 'Energized' },
]

export const EXTRA_METRICS: {
  key: BuiltInMetric
  label: string
  low: string
  high: string
}[] = [
  {
    key: 'emotionalStability',
    label: 'Emotional stability',
    low: 'Unsteady',
    high: 'Steady',
  },
  {
    key: 'interest',
    label: 'Interest / curiosity',
    low: 'Flat',
    high: 'Engaged',
  },
  {
    key: 'motivation',
    label: 'Motivation',
    low: 'None',
    high: 'Strong',
  },
]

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
  metric: MetricKey,
): number {
  if (value == null) return 0
  // For anxiety, higher scores are more intense (harder day), same for display.
  // Use absolute distance from midpoint so low/high both show presence without judgment colors.
  if (metric === 'anxiety') {
    return value / 10
  }
  return value / 10
}
