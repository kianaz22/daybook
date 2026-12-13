import Dexie from 'dexie'
import type { DailyEntry, SymptomObservation, TimelineEvent } from '../db/types'
import { upsertEntryWithSymptoms, upsertTimelineEvent } from './daybookApi'

class LegacyDaybookDb extends Dexie {
  dailyEntries!: Dexie.Table<DailyEntry & { id?: number }, number>
  symptoms!: Dexie.Table<
    SymptomObservation & { id?: number; entryId: number },
    number
  >
  timelineEvents!: Dexie.Table<TimelineEvent & { id?: number }, number>

  constructor() {
    super('daybook')
    this.version(1).stores({
      dailyEntries: '++id, entryDate, updatedAt',
      symptoms: '++id, entryId, symptomKey',
      timelineEvents: '++id, eventDate, category',
    })
  }
}

/** One-time import from old browser-only IndexedDB (pre-Supabase builds). */
export async function importLegacyLocalData(): Promise<{
  entries: number
  timeline: number
}> {
  const db = new LegacyDaybookDb()
  const open = await db.open().catch(() => null)
  if (!open) return { entries: 0, timeline: 0 }

  const [entries, symptoms, events] = await Promise.all([
    db.dailyEntries.toArray(),
    db.symptoms.toArray(),
    db.timelineEvents.toArray(),
  ])

  if (entries.length === 0 && events.length === 0) {
    return { entries: 0, timeline: 0 }
  }

  const symptomsByEntry = new Map<number, typeof symptoms>()
  for (const s of symptoms) {
    const list = symptomsByEntry.get(s.entryId) ?? []
    list.push(s)
    symptomsByEntry.set(s.entryId, list)
  }

  let importedEntries = 0
  for (const entry of entries) {
    const legacyId = entry.id
    const { id: _drop, ...rest } = entry
    const row: DailyEntry = {
      ...rest,
      id: undefined,
      customValues: rest.customValues ?? {},
    }
    const legacySymptoms = legacyId != null ? (symptomsByEntry.get(legacyId) ?? []) : []
    await upsertEntryWithSymptoms(
      row,
      legacySymptoms.map(({ symptomKey, severity, note, label }) => ({
        symptomKey,
        severity,
        note,
        label,
      })),
    )
    importedEntries += 1
  }

  let importedTimeline = 0
  for (const event of events) {
    const { id: _drop, ...rest } = event
    await upsertTimelineEvent({ ...rest, id: undefined })
    importedTimeline += 1
  }

  return { entries: importedEntries, timeline: importedTimeline }
}