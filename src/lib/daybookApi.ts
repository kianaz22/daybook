import type { DailyEntry, SymptomObservation, TimelineEvent } from '../db/types'
import {
  entryToRow,
  rowToEntry,
  rowToSymptom,
  rowToTimeline,
  type DailyEntryRow,
  type SymptomRow,
  type TimelineRow,
} from './daybookMappers'
import { getSupabase } from './supabase'

async function requireUserId() {
  const supabase = getSupabase()
  const { data, error } = await supabase.auth.getUser()
  if (error) throw error
  if (!data.user) throw new Error('Not signed in')
  return data.user.id
}

export async function fetchAllJournalData(): Promise<{
  dailyEntries: DailyEntry[]
  symptoms: SymptomObservation[]
  timelineEvents: TimelineEvent[]
}> {
  const supabase = getSupabase()
  const userId = await requireUserId()

  const [entriesRes, symptomsRes, timelineRes] = await Promise.all([
    supabase
      .from('daily_entries')
      .select('*')
      .eq('user_id', userId)
      .order('entry_date', { ascending: true }),
    supabase.from('symptom_observations').select('*').eq('user_id', userId),
    supabase
      .from('timeline_events')
      .select('*')
      .eq('user_id', userId)
      .order('event_date', { ascending: true }),
  ])

  if (entriesRes.error) throw entriesRes.error
  if (symptomsRes.error) throw symptomsRes.error
  if (timelineRes.error) throw timelineRes.error

  return {
    dailyEntries: (entriesRes.data as DailyEntryRow[]).map(rowToEntry),
    symptoms: (symptomsRes.data as SymptomRow[]).map(rowToSymptom),
    timelineEvents: (timelineRes.data as TimelineRow[]).map(rowToTimeline),
  }
}

export async function getEntryByDate(entryDate: string) {
  const supabase = getSupabase()
  const userId = await requireUserId()

  const { data, error } = await supabase
    .from('daily_entries')
    .select('*')
    .eq('user_id', userId)
    .eq('entry_date', entryDate)
    .maybeSingle()

  if (error) throw error
  if (!data) return null
  return rowToEntry(data as DailyEntryRow)
}

export async function getSymptomsForEntry(entryId: string) {
  const supabase = getSupabase()
  const userId = await requireUserId()

  const { data, error } = await supabase
    .from('symptom_observations')
    .select('*')
    .eq('user_id', userId)
    .eq('daily_entry_id', entryId)

  if (error) throw error
  return (data as SymptomRow[]).map(rowToSymptom)
}

export async function upsertEntryWithSymptoms(
  entry: DailyEntry,
  symptoms: Omit<SymptomObservation, 'id' | 'entryId'>[],
) {
  const supabase = getSupabase()
  const userId = await requireUserId()
  const payload = entryToRow(entry, userId)

  const { data: saved, error } = await supabase
    .from('daily_entries')
    .upsert(payload, { onConflict: 'user_id,entry_date' })
    .select()
    .single()

  if (error) throw error
  const entryId = (saved as DailyEntryRow).id

  const { error: delError } = await supabase
    .from('symptom_observations')
    .delete()
    .eq('daily_entry_id', entryId)
    .eq('user_id', userId)

  if (delError) throw delError

  if (symptoms.length > 0) {
    const { error: insError } = await supabase
      .from('symptom_observations')
      .insert(
        symptoms.map((s) => ({
          user_id: userId,
          daily_entry_id: entryId,
          symptom_key: s.symptomKey,
          severity: s.severity,
          note: s.note ?? '',
          label: s.label ?? null,
        })),
      )
    if (insError) throw insError
  }

  return entryId
}

export async function upsertTimelineEvent(
  event: TimelineEvent,
): Promise<string> {
  const supabase = getSupabase()
  const userId = await requireUserId()

  const row = {
    ...(event.id ? { id: event.id } : {}),
    user_id: userId,
    event_date: event.eventDate,
    category: event.category,
    title: event.title,
    details: event.details ?? '',
  }

  const { data, error } = await supabase
    .from('timeline_events')
    .upsert(row)
    .select('id')
    .single()

  if (error) throw error
  return (data as { id: string }).id
}

export async function deleteTimelineEvent(id: string) {
  const supabase = getSupabase()
  const userId = await requireUserId()
  const { error } = await supabase
    .from('timeline_events')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw error
}

export async function clearAllUserData() {
  const supabase = getSupabase()
  const userId = await requireUserId()

  const { error: tErr } = await supabase
    .from('timeline_events')
    .delete()
    .eq('user_id', userId)
  if (tErr) throw tErr

  const { error: sErr } = await supabase
    .from('symptom_observations')
    .delete()
    .eq('user_id', userId)
  if (sErr) throw sErr

  const { error: eErr } = await supabase
    .from('daily_entries')
    .delete()
    .eq('user_id', userId)
  if (eErr) throw eErr
}