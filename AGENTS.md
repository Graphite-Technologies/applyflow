# ApplyFlow — Project Instructions

## Product

ApplyFlow is a personal job application tracking
and AI-assisted job preparation platform.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase Auth, PostgreSQL, and RLS
- TanStack Query
- Zod
- DeepSeek API for job analysis
- Vitest (unit testing)

## Development commands

- `npm run dev` — start the development server.
- `npm run build` — production build (runs TypeScript validation).
- `npx tsc --noEmit` — type check.
- `npm run lint` — ESLint (Next.js flat config).
- `npm test` — Vitest unit tests.

## Engineering rules

1. Use TypeScript strictly.
2. Prefer Server Components by default.
3. Use Client Components only when interactivity requires them.
4. Keep components small and reusable.
5. Keep business logic out of page components.
6. Validate all user input on the server.
7. Never trust a user-supplied user_id.
8. Enforce user ownership through Supabase RLS.
9. Never expose API keys or service-role keys to the browser.
10. Use loading, empty, error and success states.
11. Use accessible labels, keyboard navigation and focus states.
12. Do not add dependencies without explaining why.
13. Do not replace existing working code unnecessarily.
14. Run relevant tests and type checks after changes.

## Workflow

Before implementing a feature:

- Inspect the existing project structure.
- Explain the files that need to change.
- Identify dependencies and risks.
- Implement one feature at a time.
- Run checks.
- Summarise files changed and outstanding issues.

## Design rules

- Use shadcn/ui components.
- Follow the existing ApplyFlow design system.
- Keep the same sidebar, topbar, spacing and typography.
- Ensure every navigation link points to a real route.
- Do not create dead buttons or decorative interactions.
