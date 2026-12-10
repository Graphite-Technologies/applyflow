-- ApplyFlow — Phase 3: reconcile schema with the application data model.
-- Adds columns the frontend tracks that were not present in the initial
-- migration. Existing columns (deadline, salary_min/max, currency,
-- employment_type, source, contact_*) remain available for later phases.

-- Free-text salary range from the application form.
alter table public.applications
  add column if not exists salary text;

-- Follow-up reminder date (distinct from the application closing `deadline`).
alter table public.applications
  add column if not exists follow_up_at timestamptz;

-- Interviewer name for scheduled interviews.
alter table public.interviews
  add column if not exists interviewer text;

-- Extended candidate profile fields.
alter table public.profiles
  add column if not exists headline text,
  add column if not exists summary text,
  add column if not exists preferred_location text,
  add column if not exists skills jsonb not null default '[]'::jsonb;

alter table public.profiles
  add column if not exists work_arrangement text;

-- Constrain the profile work-arrangement value (it allows 'any' unlike applications.work_type).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_work_arrangement_check'
  ) then
    alter table public.profiles
      add constraint profiles_work_arrangement_check
      check (work_arrangement is null or work_arrangement in ('remote', 'hybrid', 'onsite', 'any'));
  end if;
end $$;
