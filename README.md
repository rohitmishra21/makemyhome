# MakeMyHome — Home Construction Platform V1

A simple, reliable digital home-construction diary and financial tracker: expenses, material purchases, construction progress, daily updates, professionals, designs, photos and documents — from plot purchase to move-in.

Specifications live in [`docs/`](docs/) (PRD, Architecture, Database Design, API Design, User Guide).

## Stack

Next.js 16 (App Router, TypeScript) · MongoDB Atlas + Mongoose · Auth.js · Resend · Cloudflare R2 · Tailwind CSS 4 + shadcn/ui · React Hook Form + Zod · Redux Toolkit + RTK Query · Jest + React Testing Library · Vercel

## Local setup

Requirements: Node.js 20.9+ (tested on 22), npm.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Jest + React Testing Library |
| `npm run check:db` | Check the MongoDB connection from `.env.local` |

## Environment variables

See [`.env.example`](.env.example). Secrets stay server-side; never prefix them with `NEXT_PUBLIC_`.

## Project structure

```
src/
├── app/
│   ├── (auth)/          sign-in, sign-up
│   ├── (dashboard)/     the 10 V1 modules (PRD §15 navigation)
│   └── api/             Route Handlers (added per module)
├── features/            one folder per business module
├── components/
│   ├── ui/              shadcn/ui components
│   └── shared/          app-wide components (providers, nav)
├── lib/                 env, db connection, shared utilities
├── models/              Mongoose models
├── store/               Redux store + RTK Query base API
└── types/               shared types
```
