-- Custom per-user 1–10 scales + values on each daily entry.

alter table public.daily_entries
  add column if not exists custom_values jsonb not null default '{}'::jsonb;

create table if not exists public.custom_scales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null,
  low_label text not null default 'Low',
  high_label text not null default 'High',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists custom_scales_user_idx
  on public.custom_scales (user_id, sort_order);

alter table public.custom_scales enable row level security;

grant select, insert, update, delete on public.custom_scales to authenticated;

drop policy if exists "custom_scales_select_own" on public.custom_scales;
drop policy if exists "custom_scales_insert_own" on public.custom_scales;
drop policy if exists "custom_scales_update_own" on public.custom_scales;
drop policy if exists "custom_scales_delete_own" on public.custom_scales;

create policy "custom_scales_select_own"
  on public.custom_scales for select
  to authenticated
  using (auth.uid() = user_id);

create policy "custom_scales_insert_own"
  on public.custom_scales for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "custom_scales_update_own"
  on public.custom_scales for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "custom_scales_delete_own"
  on public.custom_scales for delete
  to authenticated
  using (auth.uid() = user_id);

drop trigger if exists custom_scales_updated_at on public.custom_scales;
create trigger custom_scales_updated_at
  before update on public.custom_scales
  for each row execute function public.set_updated_at();

notify pgrst, 'reload schema';
