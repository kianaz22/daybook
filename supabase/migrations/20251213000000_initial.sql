-- Daybook schema with row-level security (run in Supabase SQL editor or via CLI)

create table if not exists public.daily_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_date date not null,
  mood smallint check (mood between 1 and 10),
  anxiety smallint check (anxiety between 1 and 10),
  mental_clarity smallint check (mental_clarity between 1 and 10),
  energy smallint check (energy between 1 and 10),
  emotional_stability smallint check (emotional_stability between 1 and 10),
  interest smallint check (interest between 1 and 10),
  motivation smallint check (motivation between 1 and 10),
  sleep_duration_minutes integer,
  sleep_quality smallint check (sleep_quality between 1 and 10),
  lifestyle jsonb not null default '{}'::jsonb,
  reflection text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

create table if not exists public.symptom_observations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  daily_entry_id uuid not null references public.daily_entries (id) on delete cascade,
  symptom_key text not null,
  severity text check (severity in ('mild', 'moderate', 'severe')),
  note text not null default '',
  label text,
  created_at timestamptz not null default now()
);

create table if not exists public.timeline_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  event_date date not null,
  category text not null,
  title text not null,
  details text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists daily_entries_user_date_idx on public.daily_entries (user_id, entry_date);
create index if not exists timeline_events_user_date_idx on public.timeline_events (user_id, event_date);

alter table public.daily_entries enable row level security;
alter table public.symptom_observations enable row level security;
alter table public.timeline_events enable row level security;

create policy "daily_entries_select_own"
  on public.daily_entries for select
  using (auth.uid() = user_id);

create policy "daily_entries_insert_own"
  on public.daily_entries for insert
  with check (auth.uid() = user_id);

create policy "daily_entries_update_own"
  on public.daily_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "daily_entries_delete_own"
  on public.daily_entries for delete
  using (auth.uid() = user_id);

create policy "symptoms_select_own"
  on public.symptom_observations for select
  using (auth.uid() = user_id);

create policy "symptoms_insert_own"
  on public.symptom_observations for insert
  with check (auth.uid() = user_id);

create policy "symptoms_update_own"
  on public.symptom_observations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "symptoms_delete_own"
  on public.symptom_observations for delete
  using (auth.uid() = user_id);

create policy "timeline_select_own"
  on public.timeline_events for select
  using (auth.uid() = user_id);

create policy "timeline_insert_own"
  on public.timeline_events for insert
  with check (auth.uid() = user_id);

create policy "timeline_update_own"
  on public.timeline_events for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "timeline_delete_own"
  on public.timeline_events for delete
  using (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists daily_entries_updated_at on public.daily_entries;
create trigger daily_entries_updated_at
  before update on public.daily_entries
  for each row execute function public.set_updated_at();

drop trigger if exists timeline_events_updated_at on public.timeline_events;
create trigger timeline_events_updated_at
  before update on public.timeline_events
  for each row execute function public.set_updated_at();