import type { DaybookBackup, DailyEntry, SymptomObservation } from '../db/types'
import { fetchAllJournalData } from './daybookApi'
import { symptomLabel } from './symptoms'

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function buildBackup(): Promise<DaybookBackup> {
  const { dailyEntries, symptoms, timelineEvents, customScales } =
    await fetchAllJournalData()
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    dailyEntries,
    symptoms,
    timelineEvents,
    customScales,
  }
}

export async function exportJsonBackup() {
  const backup = await buildBackup()
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  })
  const stamp = backup.exportedAt.slice(0, 10)
  downloadBlob(`daybook-backup-${stamp}.json`, blob)
}

function csvEscape(value: string | number | null | undefined) {
  if (value == null) return ''
  const s = String(value)
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export async function exportCsvEntries() {
  const { dailyEntries, symptoms, customScales } = await fetchAllJournalData()
  const byEntry = new Map<string, SymptomObservation[]>()

  for (const s of symptoms) {
    const list = byEntry.get(s.entryId) ?? []
    list.push(s)
    byEntry.set(s.entryId, list)
  }

  const headers = [
    'entryDate',
    'mood',
    'anxiety',
    'mentalClarity',
    'energy',
    'emotionalStability',
    'interest',
    'motivation',
    'sleepDurationMinutes',
    'sleepQuality',
    'alcohol',
    'cannabis',
    'nicotine',
    'exercise',
    'social',
    'medicationNote',
    ...customScales.map((s) => `custom:${s.label}`),
    'symptoms',
    'reflection',
    'updatedAt',
  ]

  const rows = dailyEntries.map((e: DailyEntry) => {
    const entrySymptoms =
      e.id != null
        ? (byEntry.get(e.id) ?? [])
            .map((s) => {
              const label = symptomLabel(s.symptomKey, s.label)
              const sev = s.severity ? `:${s.severity}` : ''
              return `${label}${sev}`
            })
            .join('; ')
        : ''

    return [
      e.entryDate,
      e.mood,
      e.anxiety,
      e.mentalClarity,
      e.energy,
      e.emotionalStability,
      e.interest,
      e.motivation,
      e.sleepDurationMinutes,
      e.sleepQuality,
      e.lifestyle.alcohol ?? '',
      e.lifestyle.cannabis ?? '',
      e.lifestyle.nicotine ?? '',
      e.lifestyle.exercise ?? '',
      e.lifestyle.social ?? '',
      e.lifestyle.medicationNote ?? '',
      ...customScales.map((s) => e.customValues?.[s.id] ?? ''),
      entrySymptoms,
      e.reflection,
      e.updatedAt,
    ]
      .map(csvEscape)
      .join(',')
  })

  const csv = [headers.join(','), ...rows].join('\n')
  const stamp = new Date().toISOString().slice(0, 10)
  downloadBlob(
    `daybook-entries-${stamp}.csv`,
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
  )
}