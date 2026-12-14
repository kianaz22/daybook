import type {
  CustomScale,
  DailyEntry,
  LifestyleContext,
  ScaleValue,
  SymptomObservation,
  TimelineEvent,
} from '../db/types'

/** Coerce DB numbers into the 1–5 scale (or null). */
function toScaleValue(raw: number | null | undefined): ScaleValue {
  if (raw == null || !Number.isFinite(raw)) return null
  const n = Math.round(raw)
  if (n < 1 || n > 5) return null
  return n as 1 | 2 | 3 | 4 | 5
}

function toCustomValues(
  raw: Record<string, number | null> | null | undefined,
): Record<string, ScaleValue> {
  if (!raw) return {}
  const out: Record<string, ScaleValue> = {}
  for (const [key, value] of Object.entries(raw)) {
    out[key] = toScaleValue(value)
  }
  return out
}

export interface DailyEntryRow {
  id: string
  user_id: string
  entry_date: string
  mood: number | null
  anxiety: number | null
  mental_clarity: number | null
  energy: number | null
  emotional_stability: number | null
  interest: number | null
  motivation: number | null
  sleep_duration_minutes: number | null
  sleep_quality: number | null
  lifestyle: LifestyleContext
  custom_values: Record<string, number | null> | null
  reflection: string
  created_at: string
  updated_at: string
}

export interface CustomScaleRow {
  id: string
  user_id: string
  label: string
  low_label: string
  high_label: string
  sort_order: number
}

export interface SymptomRow {
  id: string
  user_id: string
  daily_entry_id: string
  symptom_key: string
  severity: 'mild' | 'moderate' | 'severe' | null
  note: string
  label: string | null
  created_at: string
}

export interface TimelineRow {
  id: string
  user_id: string
  event_date: string
  category: string
  title: string
  details: string
  created_at: string
  updated_at: string
}

export function rowToEntry(row: DailyEntryRow): DailyEntry {
  return {
    id: row.id,
    entryDate: row.entry_date,
    mood: toScaleValue(row.mood),
    anxiety: toScaleValue(row.anxiety),
    mentalClarity: toScaleValue(row.mental_clarity),
    energy: toScaleValue(row.energy),
    emotionalStability: toScaleValue(row.emotional_stability),
    interest: toScaleValue(row.interest),
    motivation: toScaleValue(row.motivation),
    sleepDurationMinutes: row.sleep_duration_minutes,
    sleepQuality: toScaleValue(row.sleep_quality),
    lifestyle: row.lifestyle ?? {},
    customValues: toCustomValues(row.custom_values),
    reflection: row.reflection ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function entryToRow(
  entry: DailyEntry,
  userId: string,
): Omit<DailyEntryRow, 'id' | 'created_at' | 'updated_at'> & {
  id?: string
} {
  return {
    ...(entry.id ? { id: entry.id } : {}),
    user_id: userId,
    entry_date: entry.entryDate,
    mood: entry.mood,
    anxiety: entry.anxiety,
    mental_clarity: entry.mentalClarity,
    energy: entry.energy,
    emotional_stability: entry.emotionalStability,
    interest: entry.interest,
    motivation: entry.motivation,
    sleep_duration_minutes: entry.sleepDurationMinutes,
    sleep_quality: entry.sleepQuality,
    lifestyle: entry.lifestyle ?? {},
    custom_values: entry.customValues ?? {},
    reflection: entry.reflection ?? '',
  }
}

export function rowToCustomScale(row: CustomScaleRow): CustomScale {
  return {
    id: row.id,
    label: row.label,
    lowLabel: row.low_label,
    highLabel: row.high_label,
    sortOrder: row.sort_order,
  }
}

export function rowToSymptom(row: SymptomRow): SymptomObservation {
  return {
    id: row.id,
    entryId: row.daily_entry_id,
    symptomKey: row.symptom_key as SymptomObservation['symptomKey'],
    severity: row.severity,
    note: row.note ?? '',
    label: row.label ?? undefined,
  }
}

export function rowToTimeline(row: TimelineRow): TimelineEvent {
  return {
    id: row.id,
    eventDate: row.event_date,
    category: row.category as TimelineEvent['category'],
    title: row.title,
    details: row.details ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}