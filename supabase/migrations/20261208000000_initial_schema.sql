-- ApplyFlow — initial schema
-- Creates the Supabase foundation: user-owned tables, ownership-enforcing
-- foreign keys, row-level security, and support functions/triggers.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  timezone text,
  notification_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- applications
-- ---------------------------------------------------------------------------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  company text not null,
  job_title text not null,
  job_url text,
  location text,
  work_type text check (work_type in ('remote', 'hybrid', 'onsite')),
  employment_type text check (
    employment_type in ('full_time', 'part_time', 'contract', 'internship', 'freelance', 'temporary', 'other')
  ),
  salary_min numeric,
  salary_max numeric,
  currency text default 'USD',
  status text not null default 'saved'
    check (status in ('saved', 'applied', 'interview', 'offer', 'rejected')),
  source text,
  applied_at timestamptz,
  deadline timestamptz,
  description text,
  contact_name text,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Enables composite foreign keys from child tables to enforce that a child
  -- row references an application owned by the same user.
  unique (id, user_id)
);

-- ---------------------------------------------------------------------------
-- application_notes
-- ---------------------------------------------------------------------------
create table if not exists public.application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (application_id, user_id)
    references public.applications (id, user_id)
    on delete cascade
);

-- ---------------------------------------------------------------------------
-- interviews
-- ---------------------------------------------------------------------------
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  interview_type text
    check (interview_type in ('phone', 'video', 'technical', 'behavioral', 'panel', 'onsite')),
  scheduled_at timestamptz,
  duration_minutes integer,
  meeting_link text,
  location text,
  notes text,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'cancelled', 'rescheduled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (application_id, user_id)
    references public.applications (id, user_id)
    on delete cascade
);

-- ---------------------------------------------------------------------------
-- job_analyses
-- ---------------------------------------------------------------------------
create table if not exists public.job_analyses (
  id uuid primary key default gen_random_uuid(),
  application_id uuid,
  user_id uuid not null references auth.users (id) on delete cascade,
  job_title text,
  company text,
  job_description text,
  analysis_result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (application_id, user_id)
    references public.applications (id, user_id)
    on delete cascade
);

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  message text,
  type text,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists applications_user_id_idx on public.applications (user_id);
create index if not exists applications_status_idx on public.applications (status);
create index if not exists application_notes_application_id_idx on public.application_notes (application_id);
create index if not exists application_notes_user_id_idx on public.application_notes (user_id);
create index if not exists interviews_application_id_idx on public.interviews (application_id);
create index if not exists interviews_user_id_idx on public.interviews (user_id);
create index if not exists interviews_scheduled_at_idx on public.interviews (scheduled_at);
create index if not exists job_analyses_user_id_idx on public.job_analyses (user_id);
create index if not exists job_analyses_application_id_idx on public.job_analyses (application_id);
create index if not exists notifications_user_id_idx on public.notifications (user_id);
create index if not exists notifications_read_at_idx on public.notifications (read_at);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

create trigger application_notes_set_updated_at
  before update on public.application_notes
  for each row execute function public.set_updated_at();

create trigger interviews_set_updated_at
  before update on public.interviews
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-create a profile when a new auth user registers.
-- Uses safe defaults when optional metadata is absent; never fails on missing
-- metadata.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, timezone)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      ''
    ),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'timezone', 'UTC')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.applications enable row level security;
alter table public.application_notes enable row level security;
alter table public.interviews enable row level security;
alter table public.job_analyses enable row level security;
alter table public.notifications enable row level security;

-- profiles — owner only
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles
  for delete using (auth.uid() = id);

-- applications — owner only
create policy "applications_select_own" on public.applications
  for select using (auth.uid() = user_id);
create policy "applications_insert_own" on public.applications
  for insert with check (auth.uid() = user_id);
create policy "applications_update_own" on public.applications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "applications_delete_own" on public.applications
  for delete using (auth.uid() = user_id);

-- application_notes — owner only (application ownership enforced by composite FK)
create policy "application_notes_select_own" on public.application_notes
  for select using (auth.uid() = user_id);
create policy "application_notes_insert_own" on public.application_notes
  for insert with check (auth.uid() = user_id);
create policy "application_notes_update_own" on public.application_notes
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "application_notes_delete_own" on public.application_notes
  for delete using (auth.uid() = user_id);

-- interviews — owner only (application ownership enforced by composite FK)
create policy "interviews_select_own" on public.interviews
  for select using (auth.uid() = user_id);
create policy "interviews_insert_own" on public.interviews
  for insert with check (auth.uid() = user_id);
create policy "interviews_update_own" on public.interviews
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "interviews_delete_own" on public.interviews
  for delete using (auth.uid() = user_id);

-- job_analyses — owner only (application ownership enforced by composite FK
-- when application_id is set; null application_id is allowed for unattached analyses)
create policy "job_analyses_select_own" on public.job_analyses
  for select using (auth.uid() = user_id);
create policy "job_analyses_insert_own" on public.job_analyses
  for insert with check (auth.uid() = user_id);
create policy "job_analyses_update_own" on public.job_analyses
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "job_analyses_delete_own" on public.job_analyses
  for delete using (auth.uid() = user_id);

-- notifications — owner only
create policy "notifications_select_own" on public.notifications
  for select using (auth.uid() = user_id);
create policy "notifications_insert_own" on public.notifications
  for insert with check (auth.uid() = user_id);
create policy "notifications_update_own" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications_delete_own" on public.notifications
  for delete using (auth.uid() = user_id);
