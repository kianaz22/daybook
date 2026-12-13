-- Idempotent fix for 403 on daily_entries (RLS / missing grants).
-- Run this in the Daybook project's SQL editor.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on public.daily_entries to authenticated;
grant select, insert, update, delete on public.symptom_observations to authenticated;
grant select, insert, update, delete on public.timeline_events to authenticated;

alter table public.daily_entries enable row level security;
alter table public.symptom_observations enable row level security;
alter table public.timeline_events enable row level security;

drop policy if exists "daily_entries_select_own" on public.daily_entries;
drop policy if exists "daily_entries_insert_own" on public.daily_entries;
drop policy if exists "daily_entries_update_own" on public.daily_entries;
drop policy if exists "daily_entries_delete_own" on public.daily_entries;

create policy "daily_entries_select_own"
  on public.daily_entries for select
  to authenticated
  using (auth.uid() = user_id);

create policy "daily_entries_insert_own"
  on public.daily_entries for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "daily_entries_update_own"
  on public.daily_entries for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "daily_entries_delete_own"
  on public.daily_entries for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "symptoms_select_own" on public.symptom_observations;
drop policy if exists "symptoms_insert_own" on public.symptom_observations;
drop policy if exists "symptoms_update_own" on public.symptom_observations;
drop policy if exists "symptoms_delete_own" on public.symptom_observations;

create policy "symptoms_select_own"
  on public.symptom_observations for select
  to authenticated
  using (auth.uid() = user_id);

create policy "symptoms_insert_own"
  on public.symptom_observations for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "symptoms_update_own"
  on public.symptom_observations for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "symptoms_delete_own"
  on public.symptom_observations for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "timeline_select_own" on public.timeline_events;
drop policy if exists "timeline_insert_own" on public.timeline_events;
drop policy if exists "timeline_update_own" on public.timeline_events;
drop policy if exists "timeline_delete_own" on public.timeline_events;

create policy "timeline_select_own"
  on public.timeline_events for select
  to authenticated
  using (auth.uid() = user_id);

create policy "timeline_insert_own"
  on public.timeline_events for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "timeline_update_own"
  on public.timeline_events for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "timeline_delete_own"
  on public.timeline_events for delete
  to authenticated
  using (auth.uid() = user_id);

notify pgrst, 'reload schema';
