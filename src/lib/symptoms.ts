import type { SymptomKey } from '../db/types'

export const SYMPTOM_OPTIONS: { key: SymptomKey; label: string }[] = [
  { key: 'dizziness', label: 'Dizziness / light-headedness' },
  { key: 'brain_zaps', label: 'Brain zaps / electric-shock sensations' },
  { key: 'visual_disturbance', label: 'Visual disturbance' },
  { key: 'headache', label: 'Headache' },
  { key: 'muscle_tension', label: 'Muscle soreness / tension' },
  { key: 'nausea', label: 'Nausea / digestive discomfort' },
  { key: 'sleep_disturbance', label: 'Sleep disturbance / vivid dreams' },
  { key: 'palpitations', label: 'Palpitations / fast heartbeat' },
  { key: 'other', label: 'Other' },
]

export function symptomLabel(key: SymptomKey, customLabel?: string) {
  if (key === 'other' && customLabel?.trim()) return customLabel.trim()
  return SYMPTOM_OPTIONS.find((s) => s.key === key)?.label ?? key
}
