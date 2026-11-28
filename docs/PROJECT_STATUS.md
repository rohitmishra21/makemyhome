# MakeMyHome — Project Status & Change Log

**Read this first in every new session.** Update it at the end of every screen/phase
(status table, "Uncommitted work", and a new change-log entry).

Last updated: **28 Nov 2026**

---

## 1. Where we are

| Phase | Status |
| --- | --- |
| Environment setup (Next.js 16, stack, env template) | ✅ Done, pushed |
| Database layer (12 Mongoose models, constants, API helpers) | ✅ Code done, pushed — **not yet run against a live DB** (see §6) |
| **UI phase** — build every Stitch screen with sample data | 🔄 **In progress** (current phase) |
| Backend phase — Auth.js, API routes, RTK Query, R2, Resend | ⏳ Not started (after all UI) |

The user chose **UI first**: design every screen in Google Stitch, build the UI with sample
data, then wire the backend.

## 2. Screen progress

Legend: ✅ built & committed · 🟡 built, **not committed** · ⬜ designed in Stitch, not built · ✏️ not designed yet (prompt in `docs/stitch-prompts.md`)

| # | Screen | Route | Status |
| --- | --- | --- | --- |
| — | Sign In | `/sign-in` | ✅ |
| 1 | Create Account | `/sign-up` | ✅ |
| 2 | Forgot Password | `/forgot-password` | ✅ |
| 3 | Reset Password | — | ✏️ |
| 4 | Create Your Home Project | `/create-project` | ✅ |
| 5 | Accept Invitation | `/invite/[token]` | ✅ (try `/invite/expired`, `/invite/revoked`, `/invite/accepted`) |
| 6 | Dashboard + app shell (sidebar, top bar, phone bottom bar) | `/dashboard` | ✅ |
| 7 | Expenses list | `/expenses` | ✅ |
| 8 | Add Expense | `/expenses/new` (panel over list / full page) | ✅ |
| 9 | Expense Details (+ Edit `/expenses/[id]/edit`, Repeat `/expenses/new?repeat=<id>`) | `/expenses/[id]` (panel over list / full page) | ✅ |
| 10 | Materials overview | `/materials` | ✅ |
| 11 | Material Purchase History | `/materials/history?name=<material>` | ✅ |
| 12 | Add / Edit / Repeat Material Purchase | `/materials/new` (`?repeat=<id>`), `/expenses/[id]/edit` for material purchases (panel / full page) | ✅ |
| 13 | Construction Progress (+ Add stage, Rooms dialogs) | `/progress` | ✅ |
| 14 | Stage Details (rooms & tasks, task panel, Add task) | `/progress/[stageId]` | ✅ |
| 15 | Daily Updates list | `/daily-updates` | ✅ |
| 16 | Add / Edit Daily Update | `/daily-updates/new`, `/daily-updates/[id]/edit` (panel over list / full page) | ✅ |
| 17 | Timeline | `/timeline` | ✅ |
| 18–19 | People & Professionals, Add/View Professional | `/professionals` | ✏️ |
| 20–21 | Design Gallery, Design Details | `/designs` | ✏️ |
| 22 | Photos & Documents | `/documents` | ✏️ |
| 23–24 | Project Settings | `/settings` | ✏️ |
| 25 | Recently Deleted | — | ✏️ |

Placeholder pages exist for every module route not yet built.

## 3. Uncommitted work (as of 28 Nov 2026)

**Timeline** is built and checked (typecheck, lint, 181 tests, production build, responsive sweep
of 18 routes × 5 sizes plus all 12 stage pages clean — no crashes, real-click test of a type filter
and opening an item), committed and pushed on 28 Nov 2026. Files:

- `src/app/(dashboard)/timeline/page.tsx` (replaced placeholder)
- `src/features/timeline/`: `types.ts`, `lib/timeline.ts`, `data/sample-timeline.ts`,
  `components/timeline-view.tsx` (+ `.test.tsx`)
- new `src/lib/months.ts` (`shiftMonth`, `monthLabel`, `daysInMonth`, `weekdayOf`); the
  daily-updates lib re-exports them
- **bug fix** `features/progress/data/sample-progress.ts`: Brickwork completion dates were
  generated as 20, 24, 28, 32 and 36 Oct — "32 Oct" and "36 Oct" don't exist, so the Walls /
  Brickwork stage page would crash ("Invalid time value"). Now 8, 13, 18, 23, 28 Oct; a test checks
  every sample date is a real date.

**Next:** ask the user which
screen to design in Stitch next (People & Professionals, Design Gallery, Photos & Documents,
Project Settings, Recently Deleted, Reset Password — prompts in `docs/stitch-prompts.md`).
Generate with Stitch's `generate_screen_from_text` (design system
`assets/1897ffb43ef946f6b0deab674bf082a4`), show the user, then build.

**Testing note:** the responsive sweep must open **every** dynamic page (all stages, not a
sample of them) — the Brickwork date bug only showed on a stage page the sweep had skipped.

**API gaps to resolve in the backend phase (discuss before changing the docs):**
1. The task panel shows and edits a task's `remarks`, but `GET /api/progress` (API Design §9)
   doesn't return remarks for each task. Add `remarks` to the task shape (smallest change), or add
   `GET /api/tasks/:id`.
2. Daily update cards show each update's work lines (room, description, linked task + new status),
   tomorrow's plan, remarks and photo count, but `GET /api/daily-updates` (API Design §10) lists
   only entry count, first photo and workers present. Add those fields to the list items, or show
   less on the cards.

**Responsive check (run before each commit):** load every built route in iframes at 360×640,
390×844, 768×1024, 1280×800 and 1920×1050 and check: no sideways scroll; auth/onboarding screens
fit with no vertical scroll; no buttons under 36 px tall; on phones every input/select is ≥16 px
(iOS zoom). Then look at each screen at the `mobile` preset (375×812). Run it as a background
script that stores results on `window` and read them in later calls (one call times out at 45 s).

## 4. How we work (agreed workflow)

For **each screen**, in order:
1. Read the Stitch design (screenshot + HTML) — see §5.
2. Build it with the Stitch design system, **mobile first**; map content to the PRD / User Guide
   wording; remove anything not in the V1 docs (and tell the user what was removed and why).
3. Data shaped exactly like the documented API response; sample data in
   `src/features/<feature>/data/sample-*.ts` (the only file to replace in the backend phase).
4. Tests (Jest + RTL) for rules and behaviour.
5. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
6. Verify in the browser on the **production server** (launch config `prod`, port 3005) at phone,
   tablet, laptop and large sizes; screens that should fit one viewport are measured.
7. User reviews → commit (one commit per screen) → push → next screen.

Rules from the user:
- Strict V1 scope; follow the docs in `docs/` (see `CLAUDE.md`). One step at a time.
- **No scrollbars**: auth/onboarding screens fit one screen with no scroll; long app screens scroll
  with the scrollbar hidden (design system), and nothing scrolls sideways.
- Keep the Stitch theme/fonts exactly; don't invent new styles.

## 5. Google Stitch

- Project **"Themed Sign In Page"** = `projects/6791015967129419294` holds the design system and all
  MakeMyHome screens. (Copy in screens still says "Lumé Interiors" — placeholder branding, replace.)
- MCP endpoint `https://stitch.googleapis.com/mcp`, header `X-Goog-Api-Key`. The key is **not**
  stored anywhere — ask the user for it each session (the `claude` CLI isn't installed, so the
  server isn't registered; calls were made directly with `curl` JSON-RPC: `list_screens`,
  then each screen's `htmlCode.downloadUrl` / `screenshot.downloadUrl` with the key header;
  responses are JSON `{ dataString }`).
- Downloaded designs lived in a session scratchpad and are gone; re-download per screen.

| Screen | Stitch screen id |
| --- | --- |
| Client Sign In | `01662773de8a413188f83d144d5b8071` |
| Create Account | `3e744320e8f84eea812971b2bf7bbbfc` |
| Forgot Password | `1f57fe31e8f34c22bbc448ac5baaedad` |
| Create Your Home Project | `aceb26c3b68d4fc5af78a1195c568449` |
| Accept Invitation | `35c5ed47277b465495f3212b5033e8e5` |
| Dashboard | `fb2150ee3ed74444bf0df4e0b81ad34c` |
| Expenses | `48a19d6c24eb4ee3b07fdfe4d6e9064d` |
| Add Expense | `ab76239878504dde94f87ecd166c7f86` |
| Expense Details | `cf33ff76b662451186d07b14166f3903` |
| Materials | `bae23a6d02474b54a8ab8e2df325b293` |
| Cement Purchase History | `34083d96ba6d4e459e88605f1015c09b` |
| Construction Progress | `3c8c1b13973a47cb94bb0adb3e2d8d51` |
| Plastering & Flooring — Stage Details | `6502fe9d85f943c79929a960bca88f58` |
| Daily Updates | `38e280eaf27e4196b448f83198a9a775` |
| Add Daily Update (generated in Stitch 28 Nov via `generate_screen_from_text`) | `9e27515ab80c41469aa707fe68887080` |
| Add Material Purchase (generated in Stitch 28 Nov) | `f33741d2bc8c4b2c97a25cfb79683107` |
| Timeline (generated in Stitch 28 Nov) | `e8631d0749484f7d9233406c7cec120a` |

Stitch photos often contain baked-in fake UI/text (crop them) and some URLs return 403 (reuse
existing assets).

## 6. Known issues & gotchas

- **OneDrive folder → stale dev server.** Turbopack file watching/caching is unreliable here; the
  dev server (and once, a build) served old files. Dev FS cache is disabled in `next.config.ts`.
  Verify on the production server (`npm run build`, then launch config `prod`, port 3005). The user
  often runs their own `next dev` on port 3000 — don't kill it; ask them to restart it when stale.
- **Next 16 Cache Components**: no `Math.random()`/`new Date()` while prerendering (Redux store is
  wrapped in `<Suspense>`; "today" comes from `useToday()` in the browser). Read `params` inside
  `<Suspense>` (see `invite/[token]`).
- **Closed panels stay mounted** (React Activity) — reset forms explicitly on save/cancel.
- **Route types**: after adding routes/slots, run `npx next typegen` if `tsc` complains about
  `.next/dev/types`.
- **Shell escaping**: regexes with `\s`/`\d` get mangled in `node -e` via Bash — use the Edit tool.
- **MongoDB not connected**: Atlas rejected this PC even with `0.0.0.0/0`; unresolved. `.env.local`
  has `MONGODB_URI` (ends with `/makemyhome`) and `AUTH_SECRET`; Google/Resend/R2 keys still empty.
  Parked until the backend phase.
- **Material purchases: no Edit/Repeat yet.** Expense Details shows only Delete for them; Edit and
  Repeat belong to the Add Material Purchase form (screen 12, not designed). Add them then.
- **Edit keeps existing receipts out of the form**: the form only adds a new receipt; existing files
  show on Details. Revisit when files are wired to R2.
- **Hidden panels + keys**: expense forms are keyed by their source (`repeat` id / expense id) so a
  closed-but-mounted form never keeps copied values.
- **Browser testing**: `history.back()` / `router.back()` after *script* clicks does nothing (Chrome
  skips history entries made without a user gesture). Test Close/Delete with real clicks (`ref`s).
  Browser-pane screenshots at custom desktop sizes come back cropped — measure with JS/iframes.

## 7. Change log

### 2026-11-28
- **Timeline** (committed + pushed): designed in Stitch from the screen-17 prompt, then built. Month
  selector (can't go past this month) + "All time", type chips (All, Expenses, Material purchases,
  Daily updates, Completed tasks & stages, Design decisions, New contacts, Files — the chip row
  swipes on phones), days newest first with weekday and Today/Yesterday, items with type icon,
  summary, "by" name and a link to the original record (tasks open their stage), Load more (10 per
  page with sample data; API default 50), empty state. Sample activities are built from the
  expense, daily-update and progress samples, so they agree with those screens. Removed from the
  Stitch design (not in the timeline data): "Live log / Day 114", times of day, extra detail
  lines, "View bill", "Jump to date", counts on chips.
- **Add Material Purchase** (committed + pushed): designed in Stitch from the screen-12 prompt, then
  built. Panel over Materials or a material's history (full page when opened directly). Material
  chips (predefined + custom; "+ Add material" asks for its usual unit once), date (never in the
  future), quantity (> 0, up to 2 decimals) and unit (usual unit filled in on choosing a
  material), brand, material amount, transport option cards (Included / Charged separately / No
  charge) with transport amount only when separate, live Total, category (default Construction),
  payment method and payer (remembered on this phone), requested by, description, bill photo or
  PDF. Repeat from a material expense copies everything but the date; from a history row it copies
  material, brand, quantity, unit and amount. Expense Details now has Edit and Repeat for material
  purchases; editing a material expense opens this form. `toMaterialPurchasePayload` matches
  POST /api/expenses (type material).
- **Add / Edit Daily Update** (committed + pushed): designed in Stitch from the screen-16 prompt
  (`generate_screen_from_text`, project design system), then built. Panel over the Daily Updates
  list (full page when opened directly, e.g. from the Dashboard). Update date (today; one per date —
  a taken date is refused with "open it and add to it"; never in the future), workers present
  (− / + stepper, 0–999), work entries (room, description, optional link to an open task in that
  room with In Progress / Completed — required once a task is linked; changing the room clears the
  link; remove; "+ Add another area"), photos (photos only, preview + remove), tomorrow's planned
  work, problems or remarks. Edit keeps the update's own date and shows tasks an entry already
  moved as a read-only note (editing never undoes a task status). `toDailyUpdatePayload` matches
  the API body.
- **Daily Updates list** (committed + pushed): month selector (previous / next, can't go past this
  month); month summary (updates / days so far, average workers a day, work entries); "one update
  per date" note; one card per date, newest first — date + weekday, Today/Yesterday, workers, entry
  count, first photo with "+N photos", work lines with linked-task status, tomorrow's planned
  work, problems or remarks, photo count and Edit; Load more (5 per page with sample data);
  empty month state; "+ Add Update" (phone FAB). 17 Nov matches the Dashboard's latest update.
  Removed from the Stitch design (not in V1 docs): weather/site conditions, stage strip,
  "supervisor signed", "Day 114 of project", worker breakdown, "logged by", View Full Day Log.
- **Stage Details** (committed + pushed): `/progress/[stageId]` with Back to Construction Progress;
  stage number, status, start/completion date, weight and %; counts (rooms, tasks done / in
  progress, photos); rooms as open/close sections with their % and "x of y tasks finished"; each
  task has a Not started / In progress / Completed control (radio group, arrow keys), Optional
  badge, completion date, remark and photo count. Tapping a task opens the task panel (status,
  completion date — today by default, never in the future — remarks, completion photos with add
  and remove, and under "Edit task" the name and Optional). "+ Add task" (room, name unique in
  that room, Optional). Changes update room and stage % at once. Sample data now includes the
  Stitch Plastering & Flooring tasks, so the sample overall is 57%; the Dashboard is built from the
  same data so it agrees. Unknown stage → not found. Removed from the Stitch design (not in V1
  docs): stage description, est. completion, velocity/on track, supervisor/lead artisan, Stage
  Audit Report, filters; the task panel is a dialog (sheet on phones) instead of a side column.
- **Construction Progress** (committed + pushed): overall % (weighted, same as the Dashboard: 49%) with
  a ring of stages done, current stage + start date, rooms card; 12 stages in order with status,
  task summary ("2 of 5 tasks completed · 1 optional"), progress bar — or a "Mark completed" switch
  for stages without tasks (overall % updates at once; today's date saved). The current stage lists
  its rooms with their %. "+ Add stage" (name, weight 0–100, unique) and "Rooms" (add, rename,
  remove; Whole House and rooms with tasks are locked) dialogs. Rows open `/progress/[stageId]`
  (placeholder). `buildProgress` mirrors the server rules (stage status from tasks, optional tasks
  ignored). Shared `Modal` (focus via `data-autofocus`, so list dialogs don't open the phone
  keyboard). Removed from the Stitch design (not in V1 docs): "On schedule", next milestone, site
  log, phase audit, "sanctioned" chips, view-by-room chips, stage descriptions, quality-audit
  card and PDF export.
- **Material Purchase History** (committed + pushed): `/materials/history?name=` with Back to
  Materials; total quantity (each unit separately), total spent + average rate (one unit only),
  purchases; brand-wise summary with share bar ("Not specified" for no brand); purchases newest
  first — stacked rows on phones, a table on tablets (rate under quantity, icon-only Repeat) and
  a Rate column from 1280 px; Load more after 20 (API page size). Repeat links to
  `/materials/new?repeat=<id>` (placeholder until screen 12). Unknown material → not found.
  Removed from the Stitch design (not in V1 docs): stage chip, Export Ledger, deliveries/challans,
  invoice/budget badges, paid-by/receipt columns (not in the history API), search/brand
  filter/sort, "Procurement Efficiency Note" and supplier analytics.
- `b028e01` **Materials overview**: total spent on materials with a share bar (top 4 +
  Others, whole percents adding to 100), materials/purchases counts, search, one card per
  material + unit (total quantity, total spent, purchases, average rate), highest spend first;
  "Recent purchases" (latest 5 material expenses → Expense Details); "+ Add Purchase" (phone FAB).
  Cards open `/materials/history?name=` (mirrors the API query; avoids `/` in names like
  "Sand / Ret" breaking a path segment). Removed from the Stitch design (not in V1 docs): Export
  Summary, "Target procurement cap", material groups (Structural/Masonry/Aggregates), sort,
  deliveries/challans/reconciliation, active-stage card.
- **Mobile-first pass over all built screens**: Expenses filter dropdowns now 16 px on phones
  (were 13 px → iOS zoom) in a 2-column layout with the date range full width; Accept Invitation
  hides its intro line on phones shorter than 1040 px (was 12 px too tall at 390×844).
- **Expense Details** (committed + pushed): panel over the list / full page; data shaped like
  `GET /api/expenses/:id` (payer, requester, files, material + transport split). Edit and Repeat
  reuse the Add Expense form (quick expenses only); Delete asks first, then closes. Removed from the
  Stitch design (not in V1 docs): voucher number, "Verified & Reconciled", stage, time, UPI
  reference, vendor/location chips, "Recorded by", and "30 days" (no retention rule in the docs).
- `c0546e0` **Add Expense** (committed + pushed): panel over the Expenses list via intercepting route
  (`@modal/(.)new`), full page when opened directly; PRD §6 A fields; last-used category / payment
  method / payer remembered in localStorage (PRD §13); receipt picker with type/size checks;
  form resets on save/cancel/×. Dashboard "+ Expense" opens it.
- `74ccf1d` **Expenses list**: total spent, search, type/category/payer/date filters (mirror
  `GET /api/expenses` query), day groups with totals, Load more, phone FAB. Shared sample project,
  `useToday` hook.
- `0d559d8` **Dashboard + app shell**: sidebar, top bar, phone bottom bar + More sheet; dashboard
  cards per PRD §5; `lib/progress.ts` (DB Design §5 calculations); global hidden scrollbars.
- `61c7706` **Accept Invitation**: 4 states (pending/expired/revoked/accepted); params read inside
  `<Suspense>`; `formatDisplayDate`.
- `c1b71af` **Create Your Home Project** (`/create-project`); new `features/project`.

### 2026-11-21 → 2026-11-27
- `8e46980` **Forgot Password** (form + "Reset link sent" state); AuthLayout 6-6 split option.
- `2c4e787` `docs/stitch-prompts.md` — prompts for all 25 screens.
- `c8327d6` **Sign In + Create Account**; Stitch design system tokens in `globals.css`;
  `tall/taller/short` height variants; Turbopack dev cache disabled.
- `4f96773` **Database layer**: 12 models, soft delete, constants, API response/error helpers.
- `c6f4f68` **Environment setup**.
