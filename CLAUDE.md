@AGENTS.md

# MakeMyHome — Home Construction Platform V1

A responsive web app that is a home-construction diary and money tracker for one home project per account.

**Start every session by reading `docs/PROJECT_STATUS.md`** — current phase, which screens are
built, uncommitted work, the agreed per-screen workflow, Stitch screen IDs, known issues and the
change log. Update it at the end of each screen.

## Source of truth (in `docs/`, read in this order)

1. `01_PRD_V1.1.docx` — what to build (features, acceptance criteria)
2. `02_Architecture_V1.docx` — stack and technical decisions (decision register §15)
3. `03_Database_Design_V1.docx` — 12 collections, fields, calculations, indexes
4. `04_API_Design_V1.docx` — 61 REST endpoints, response/error format, RTK Query tags; §16 lists DB-design amendments
5. `05_User_Guide_V1.docx` — expected user-facing behaviour and wording

## Working rules

- **Strict V1 scope.** Build only what these documents specify. No future-version features, tools or services. Any change to a recorded decision is discussed and approved first.
- **One phase at a time.** Finish and confirm each step with the user before starting the next; do not jump ahead.
- Stack: Next.js (App Router, TypeScript) full-stack modular monolith · MongoDB Atlas + Mongoose · Auth.js (email/password + Google) · Resend · Cloudflare R2 · Tailwind + shadcn/ui · React Hook Form + Zod · Redux Toolkit + RTK Query · Jest + RTL · Vercel.
- Feature-based code in `src/features/<feature>/`; Mongoose models in `src/models/`; RTK Query base slice in `src/store/api.ts` (features use `injectEndpoints`).
- Server-only code (`src/lib/db.ts`, `src/lib/env.ts`, models) must never be imported into client components. Never expose secrets via `NEXT_PUBLIC_`.
- Money is integer paise; business dates are `YYYY-MM-DD` strings (India time); soft delete everywhere.

## Commands

- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm test`
- `npm run check:db` — verify `MONGODB_URI` in `.env.local` connects
