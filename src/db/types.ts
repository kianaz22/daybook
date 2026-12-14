export type ScaleValue = 1 | 2 | 3 | 4 | 5 | null

export type SymptomSeverity = 'mild' | 'moderate' | 'severe' | null

export type SymptomKey =
  | 'dizziness'
  | 'brain_zaps'
  | 'visual_disturbance'
  | 'headache'
  | 'muscle_tension'
  | 'nausea'
  | 'sleep_disturbance'
  | 'palpitations'
  | 'other'

export type TimelineCategory =
  | 'medication'
  | 'appointment'
  | 'life'
  | 'routine'
  | 'other'

export type CoreMetric = 'mood' | 'anxiety' | 'mentalClarity' | 'energy'

export type ExtraMetric = 'emotionalStability' | 'interest' | 'motivation'

export type BuiltInMetric = CoreMetric | ExtraMetric
export type MetricKey = BuiltInMetric | `c:${string}`

export interface CustomScale {
  id: string
  label: string
  lowLabel: string
  highLabel: string
  sortOrder: number
}

export interface LifestyleContext {
  alcohol?: string
  cannabis?: string
  nicotine?: string
  exercise?: string
  social?: string
  medicationNote?: string
}

export interface SymptomObservation {
  id?: string
  entryId: string
  symptomKey: SymptomKey
  severity: SymptomSeverity
  note: string
  label?: string
}

export interface DailyEntry {
  id?: string
  entryDate: string
  mood: ScaleValue
  anxiety: ScaleValue
  mentalClarity: ScaleValue
  energy: ScaleValue
  emotionalStability: ScaleValue
  interest: ScaleValue
  motivation: ScaleValue
  sleepDurationMinutes: number | null
  sleepQuality: ScaleValue
  lifestyle: LifestyleContext
  customValues: Record<string, ScaleValue>
  reflection: string
  createdAt: string
  updatedAt: string
}

export interface TimelineEvent {
  id?: string
  eventDate: string
  category: TimelineCategory
  title: string
  details: string
  createdAt: string
  updatedAt: string
}

export interface DaybookBackup {
  version: 1
  exportedAt: string
  dailyEntries: DailyEntry[]
  symptoms: SymptomObservation[]
  timelineEvents: TimelineEvent[]
  customScales?: CustomScale[]
}

export function emptyLifestyle(): LifestyleContext {
  return {}
}

export function createBlankEntry(entryDate: string): DailyEntry {
  const now = new Date().toISOString()
  return {
    entryDate,
    mood: null,
    anxiety: null,
    mentalClarity: null,
    energy: null,
    emotionalStability: null,
    interest: null,
    motivation: null,
    sleepDurationMinutes: null,
    sleepQuality: null,
    lifestyle: emptyLifestyle(),
    customValues: {},
    reflection: '',
    createdAt: now,
    updatedAt: now,
  }
}
