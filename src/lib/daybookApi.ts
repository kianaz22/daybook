import type {
  CustomScale,
  DailyEntry,
  SymptomObservation,
  TimelineEvent,
} from '../db/types'
import {
  entryToRow,
  rowToCustomScale,
  rowToEntry,
  rowToSymptom,
  rowToTimeline,
  type CustomScaleRow,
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
  customScales: CustomScale[]
}> {
  const supabase = getSupabase()
  const userId = await requireUserId()

  const [entriesRes, symptomsRes, timelineRes, scalesRes] = await Promise.all([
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
    supabase
      .from('custom_scales')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true }),
  ])

  if (entriesRes.error) throw entriesRes.error
  if (symptomsRes.error) throw symptomsRes.error
  if (timelineRes.error) throw timelineRes.error

  const customScales = scalesRes.error
    ? []
    : (scalesRes.data as CustomScaleRow[]).map(rowToCustomScale)

  return {
    dailyEntries: (entriesRes.data as DailyEntryRow[]).map(rowToEntry),
    symptoms: (symptomsRes.data as SymptomRow[]).map(rowToSymptom),
    timelineEvents: (timelineRes.data as TimelineRow[]).map(rowToTimeline),
    customScales,
  }
}

export const MAX_CUSTOM_SCALES = 8

export async function createCustomScale(input: {
  label: string
  lowLabel: string
  highLabel: string
}) {
  const supabase = getSupabase()
  const userId = await requireUserId()
  const existing = await supabase
    .from('custom_scales')
    .select('id, sort_order')
    .eq('user_id', userId)
  if (existing.error) throw existing.error
  if ((existing.data?.length ?? 0) >= MAX_CUSTOM_SCALES) {
    throw new Error(`You can have up to ${MAX_CUSTOM_SCALES} custom scales.`)
  }
  const nextOrder =
    (existing.data ?? []).reduce(
      (max, row) => Math.max(max, row.sort_order ?? 0),
      -1,
    ) + 1

  const { data, error } = await supabase
    .from('custom_scales')
    .insert({
      user_id: userId,
      label: input.label.trim(),
      low_label: input.lowLabel.trim() || 'Low',
      high_label: input.highLabel.trim() || 'High',
      sort_order: nextOrder,
    })
    .select()
    .single()
  if (error) throw error
  return rowToCustomScale(data as CustomScaleRow)
}

export async function updateCustomScale(
  id: string,
  input: { label: string; lowLabel: string; highLabel: string },
) {
  const supabase = getSupabase()
  const userId = await requireUserId()
  const { error } = await supabase
    .from('custom_scales')
    .update({
      label: input.label.trim(),
      low_label: input.lowLabel.trim() || 'Low',
      high_label: input.highLabel.trim() || 'High',
    })
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw error
}

export async function deleteCustomScale(id: string) {
  const supabase = getSupabase()
  const userId = await requireUserId()
  const { error } = await supabase
    .from('custom_scales')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw error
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

  await supabase.from('custom_scales').delete().eq('user_id', userId)
}