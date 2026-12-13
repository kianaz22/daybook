import Dexie, { type EntityTable } from 'dexie'
import type {
  DailyEntry,
  SymptomObservation,
  TimelineEvent,
} from './types'

class DaybookDatabase extends Dexie {
  dailyEntries!: EntityTable<DailyEntry, 'id'>
  symptoms!: EntityTable<SymptomObservation, 'id'>
  timelineEvents!: EntityTable<TimelineEvent, 'id'>

  constructor() {
    super('daybook')
    this.version(1).stores({
      dailyEntries: '++id, entryDate, updatedAt',
      symptoms: '++id, entryId, symptomKey',
      timelineEvents: '++id, eventDate, category',
    })
  }
}

export const db = new DaybookDatabase()

export async function getEntryByDate(entryDate: string) {
  return db.dailyEntries.where('entryDate').equals(entryDate).first()
}

export async function getSymptomsForEntry(entryId: number) {
  return db.symptoms.where('entryId').equals(entryId).toArray()
}

export async function upsertEntryWithSymptoms(
  entry: DailyEntry,
  symptoms: Omit<SymptomObservation, 'id' | 'entryId'>[],
) {
  const now = new Date().toISOString()
  const existing = await getEntryByDate(entry.entryDate)

  return db.transaction('rw', db.dailyEntries, db.symptoms, async () => {
    let entryId: number

    if (existing?.id != null) {
      entryId = existing.id
      await db.dailyEntries.update(entryId, {
        ...entry,
        id: entryId,
        createdAt: existing.createdAt,
        updatedAt: now,
      })
      await db.symptoms.where('entryId').equals(entryId).delete()
    } else {
      const id = await db.dailyEntries.add({
        ...entry,
        createdAt: now,
        updatedAt: now,
      })
      if (id == null) throw new Error('Failed to create daily entry')
      entryId = id
    }

    if (symptoms.length > 0) {
      await db.symptoms.bulkAdd(
        symptoms.map((s) => ({
          ...s,
          entryId,
        })),
      )
    }

    return entryId
  })
}

export async function clearAllData() {
  await db.transaction(
    'rw',
    db.dailyEntries,
    db.symptoms,
    db.timelineEvents,
    async () => {
      await Promise.all([
        db.dailyEntries.clear(),
        db.symptoms.clear(),
        db.timelineEvents.clear(),
      ])
    },
  )
}
