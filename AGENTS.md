# Media Madrasah Project Instructions

## Ownership and sources of truth

- The user has explicitly reassigned backend implementation from OpenCode to
  VS Code Copilot for this phase. Keep backend work in `api/**`,
  `supabase/migrations/**`, backend tests, and backend contract documentation.
- Frontend React/UI work remains in `src/**` and `public/**`. Do not change
  those files as part of backend-only changes unless the user asks for an
  integration phase.
- Use `README.md`, `docs/API_CONTRACT.md`, and `docs/DATABASE_SCHEMA.md` as the
  maintained product, API, database, and deployment references. Keep both
  backend contracts synchronized with implemented code and migrations.

## Architecture

- Frontend: React, TypeScript, Vite, Tailwind, React Router.
- Backend: TypeScript Vercel Node.js Functions under root `api/`.
- Database/storage: Supabase PostgreSQL and the private `media-pdfs` bucket.
- The package manager is Bun; keep `bun.lock` synchronized and do not replace
  the existing stack.

## Security requirements

- Never put server secrets, password plaintext, hashes, session cookies, or
  signed storage tokens in frontend code, logs, tests, or Git.
- Use Argon2id for the single administrator password and a signed HttpOnly
  session cookie with exact same-origin checks on mutations.
- Protect every admin endpoint on the server and use persistent database-backed
  login rate limiting.
- Keep Storage private. Browser uploads must use server-issued signed upload
  tokens and go directly to Supabase; never proxy PDF bytes through a Function.
- Validate all request bodies, query/path values, object metadata, size, and PDF
  signature at the server trust boundary.
- Do not deploy to production or alter production Supabase resources without
  explicit user approval.
- Do not invent API/schema behavior; update code, migrations, tests, and both
  contracts together.

## Commands

- `bun run lint` — TypeScript typecheck.
- `bun run test:backend` — backend unit tests.
- `bun run build` — Vite production build.
- `bun run hash:admin-password` — generate an Argon2id hash using hidden
  interactive input; do not capture or persist plaintext.

## Deployment

Vercel Functions are discovered from `api/`. Apply and verify Supabase
migrations, RLS, and private Storage configuration before deployment. Configure
server environment values separately for Development, Preview, and Production;
never commit `.env.local` or production credentials.
