# ApplyFlow

Personal job application tracking and AI-assisted job preparation platform.

- **Stack**: Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (Auth + PostgreSQL + RLS), TanStack Query, and the DeepSeek API for AI job analysis.
- **Current state**: Fully implemented. Authentication, applications, board, interviews, notes, profile, settings, notifications, dashboard metrics, and AI job analysis are all wired to Supabase with RLS-enforced ownership.

## Features

- Email/password sign-up, sign-in, sign-out, and password recovery (Supabase Auth).
- Applications: create, edit, delete, search, filter, sort, and status tracking, plus a drag-and-drop Kanban board.
- Interviews and notes attached to applications, with ownership enforced at the database level (RLS + composite foreign keys).
- Dashboard with live statistics, upcoming interviews, follow-ups due, and notifications.
- Candidate profile and settings (notification preferences, timezone).
- AI job analysis via DeepSeek — server-side, Zod-validated, and persisted to `job_analyses`.

## Supabase setup

### 1. Create a Supabase project

1. Go to <https://supabase.com> and sign in.
2. Click **New project**, choose an organization, name, database password and region.
3. Wait for the project to provision, then open **Project Settings → API**.

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values from **Project Settings → API** (or the **Connect** dialog):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The publishable key is preferred for new projects. A legacy `anon` key works too — set `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead and the clients will fall back to it.

Never put a `service_role` key in `NEXT_PUBLIC_*` variables; those are exposed to the browser.

### 3. Apply migrations

The [Supabase CLI](https://supabase.com/docs/guides/cli) is a local dev dependency and is run via `npx supabase`. See [Supabase CLI & Database Migrations](#supabase-cli--database-migrations) for the full workflow.

```bash
npx supabase login
npx supabase link --project-ref mqtauarmhdiajaoebzmg
npx supabase db push
```

Alternatively, open the SQL editor in the dashboard and run the migration files under `supabase/migrations/`.

### 4. Verify Row Level Security

RLS is enabled and enforced by policies on every user-owned table. To confirm:

```sql
select relname, relrowsecurity
from pg_class
where relnamespace = 'public'::regnamespace
  and relkind = 'r'
order by relname;
```

`relrowsecurity` must be `true` for: `profiles`, `applications`, `application_notes`, `interviews`, `job_analyses`, `notifications`.

List the policies:

```sql
select schemaname, tablename, policyname, cmd
from pg_policies
where schemaname = 'public'
order by tablename, cmd;
```

### Tables

| Table | Purpose | Ownership column |
|---|---|---|
| `profiles` | One row per auth user | `id` (FK → `auth.users`) |
| `applications` | Job applications | `user_id` |
| `application_notes` | Notes attached to an application | `user_id` (+ composite FK `(application_id, user_id)`) |
| `interviews` | Scheduled interviews | `user_id` (+ composite FK `(application_id, user_id)`) |
| `job_analyses` | AI analysis results (may be unattached) | `user_id` (+ composite FK `(application_id, user_id)`) |
| `notifications` | In-app notifications | `user_id` |

A `handle_new_user` trigger creates a `profiles` row on sign-up, and a `set_updated_at` trigger keeps `updated_at` current on the tables that have it.

## Authentication

ApplyFlow uses Supabase Auth with the `@supabase/ssr` cookie-based session. The `/auth/callback` route exchanges the email `code` (or legacy `token_hash`) for a session, and `/dashboard/*` is protected both in the proxy (`proxy.ts`) and again in the dashboard layout via `getUser()`.

For the email flows to work, configure the following in the Supabase dashboard (**Authentication → URL Configuration**):

- **Site URL**: your app's origin, e.g. `http://localhost:3000` (local) or the deployed URL.
- **Redirect URLs**: add `<origin>/auth/callback`.

Sign-up and password-reset links point at `/auth/callback`:

- **Confirm signup** → `emailRedirectTo = <origin>/auth/callback`
- **Reset password** → `redirectTo = <origin>/auth/callback?next=/reset-password`

The default email templates already append the `RedirectTo` value, so no template edits are required unless you have customised them. A new user's `profiles` row is created automatically by the `handle_new_user` database trigger (reading `full_name` from user metadata), never by the client.

## Supabase CLI & Database Migrations

The Supabase CLI is installed as a local dev dependency and is always invoked via `npx supabase`.

### Setup (one-time)

```bash
# Install dependencies (includes the Supabase CLI dev dependency)
npm install

# Authenticate with Supabase
npx supabase login

# Initialize configuration (skip if supabase/config.jsonc already exists)
npx supabase init

# Link the existing remote project
npx supabase link --project-ref mqtauarmhdiajaoebzmg

# Verify migration history
npx supabase migration list --remote
```

The project is already initialized (`supabase/config.jsonc`) and linked to `mqtauarmhdiajaoebzmg`. Re-run the above only if the local CLI state (`.temp/`) is lost.

> The current CLI (v3.x) writes its configuration to `supabase/config.jsonc`, not `supabase/config.toml`. Both refer to the same project configuration.

### Normal migration workflow

1. Create a migration:

   ```bash
   npx supabase migration new descriptive_migration_name
   ```

2. Open the generated SQL file under `supabase/migrations/`.
3. Write and review the SQL.
4. Check migration history:

   ```bash
   npx supabase migration list --remote
   ```

5. Apply pending migrations:

   ```bash
   npx supabase db push
   ```

6. Verify migration history again:

   ```bash
   npx supabase migration list --remote
   ```

7. Test the affected application functionality.

Rules:

- Never edit a migration that has already been applied to production.
- Create a new migration for subsequent schema changes.
- Review destructive SQL carefully.
- Never run migrations against production without reviewing the SQL first.
- Do not disable RLS to solve application errors.

### Manual migration reconciliation (exceptional recovery)

Sometimes SQL is applied manually through the Supabase Dashboard SQL Editor, leaving the remote migration history unaware of the change. After verifying that the migration SQL has already been successfully applied, reconcile the history:

```bash
npx supabase migration repair 20261208000000 --status applied --remote
```

(Use the appropriate migration version.)

- `migration repair` changes the migration history only — it does **not** execute the migration SQL.
- Use it only when the corresponding SQL has already been applied and verified.
- Never use it as a substitute for applying a pending migration.
- Never mark a migration as applied merely to silence a migration error.

The existing migrations (`20261208000000` and `20261209000000`) are already reconciled. Do not run repair commands again.

### Environment & security

Required environment variables (see `.env.example`):

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Legacy fallback (optional): `NEXT_PUBLIC_SUPABASE_ANON_KEY` — used only when the publishable key is not set.

Security requirements:

- Never commit `.env.local`.
- Keep `.env.example` free of real credentials.
- Never expose the Supabase `service_role` key in frontend code.
- Never put database passwords or Supabase access tokens in source code.
- Keep RLS enabled on all user-owned tables.
- Never use service-role credentials for normal user operations.

### Developer command reference

```bash
# CLI version
npx supabase --version

# Linked project
npx supabase projects list

# Migration history
npx supabase migration list --remote

# Create a migration
npx supabase migration new migration_name

# Apply pending migrations
npx supabase db push

# Generate TypeScript database types (optional)
npx supabase gen types typescript --linked
```
