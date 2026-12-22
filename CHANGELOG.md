# Changelog — E-ZONE Hadrachot

## 1.2.0 — 2026-12-22 — a switch that closes this address (off)

The screens also run inside the coordinators' app, behind its personal logins
(ezone-coordinators, `docs/supervision-module.md`), on the same Sheet and the
same Apps Script. Nothing changes here until the switch is set.

- **Added**: `MOVED_TO_URL`. When set, pages redirect to it (302, never
  cached), login and every data call answer 410 and never reach the Sheet.
  Removing the variable opens the app again. See `docs/MOVED.md`.
- **Changed**: Railway's health check calls `GET /healthz` instead of `GET /`,
  which will answer with a redirect once the switch is set.
- No Apps Script change: the staffing status feed keeps working either way.
- **Tests**: `tests/moved.test.js` (5).

## 1.1.6 — 2026-12-21 — dependency security update

No behaviour change. `package-lock.json` only, plus one CI step.

- **Fixed**: `npm audit` reported 1 critical (`proxy-addr`, IP spoofing via an
  IPv4-mapped IPv6 trust subnet), 1 high (`body-parser`, denial of service on
  a compressed request body) and 1 moderate (`qs`). Express moves 4.22.2 →
  4.22.3 inside its existing `^4.19.2` range, with `proxy-addr` 2.0.8,
  `body-parser` 1.20.9 and `qs` 6.16.3. `npm audit` now reports 0.
- **CI**: the Tests workflow runs `npm audit --audit-level=high` after the
  suite, so a new high or critical advisory fails the check.
- **Tests**: 126 / 126, unchanged.

## 1.1.5 — 2026-08-24 — visible feedback for every action

Frontend only: every action now shows its state — pressed, in flight,
succeeded, failed.

- **Press feedback**: every button dips slightly and darkens on click;
  attendance and checkbox pills scale down under the pointer.
- **In-flight state**: every network-triggering control — בוצע, שבץ
  הדרכות, סמן הכל כבוצע היום, כניסה, supervisor save and toggle,
  attendance ticks, manual assignment and reschedule selects — is
  disabled the instant it fires and carries a small inline spinner until
  the request resolves. A single global in-flight guard means no
  double-submit is possible anywhere.
- **Result feedback**: success shows a brief Hebrew toast (נשמר בהצלחה
  and friends) and the affected row flashes once after the refresh;
  failure shows a red toast with a short message, re-enables the control,
  and keeps the dialog open so the action can be retried.
- **Long operations**: שבץ and the bulk baseline switch their confirm
  button to מעבד… with the spinner and put a subtle blurred loading veil
  over the board until the refresh completes.
- RTL, the ecosystem theme and all functionality unchanged — 126 node
  tests untouched and passing. New `scripts/ui-feedback-check.js` drives
  the app in headless Chromium against a slow simulated backend and
  asserts the spinners appear, double-clicks are swallowed — exactly one
  request per action — the מעבד… label and veil show during the bulk
  operations, and the failure path re-enables controls with a red toast.
  Not part of `npm test`, which stays network-free.

## 1.1.4 — 2026-08-24 — ecosystem theme, larger person cards, E-ZONE wordmark

Frontend-only, theme round 3: the gold-brown experiment is dropped
entirely in favor of the E-ZONE ecosystem look.

- **Ecosystem theme**: CSS variables, fonts and typography copied from
  ezone-staffing so both apps look and feel identical — dark navy
  background #0B1220, surfaces #131C30 / #1A2540, Heebo body + Frank Ruhl
  Libre headings, and the gold-amber gradient #FAC775 → #EF9F27 for
  primary buttons and active states. Overdue-red badges keep the solid
  #E24B4A fill with near-white text for high contrast against navy.
- **Larger person cards**: rows gained padding and height, and person
  names now lead — bold, 17px, a clear step above the 11 to 12px badges
  and dates around them. Supervisor rows match.
- **E-ZONE wordmark**: the header replicates the staffing brand block —
  the circular emblem image copied to public/emblem.png beside the app
  name in Frank Ruhl Libre — and the login card mirrors the staffing PIN
  card with the gradient E-ZONE wordmark.
- RTL, all functionality and all tests unchanged — 126 passing, plus the
  headless-Chromium auth-gate and baseline flows re-verified on the new
  theme.

## 1.1.3 — 2026-08-24 — one-time baseline bulk action

New admin action סמן הכל כבוצע היום for initializing the tracking baseline
after adopting the per-role cadence model.

- **Button** in the board header, styled as a subtle outlined secondary
  action — deliberately not gold, so a one-off admin action is never
  mistaken for the routine שבץ הדרכות. Opens a confirmation modal stating
  in Hebrew, without parentheses, that this is a one-time action marking
  every currently-overdue person as having completed a supervision today,
  used to set a clean starting baseline — with a breakdown of what will be
  created.
- **On confirm**: every person currently overdue — רענון באיחור included —
  becomes a COMPLETED record dated today on the track that applies to
  them: clustered guides fold into ONE group row per cluster with the
  overdue guides as attendance, everyone else gets an individual row, and
  overdue refreshers add a refresher row. Baseline rows carry no
  supervisor.
- **One backend action** — `baselineBatch` — accepts the whole list in a
  single request: `completedDate` plus items, validated in
  `lib/validate.js` AND re-validated in `Code.gs` (type whitelist, house /
  cluster / attendance checks, per-track dedupe, `BATCH_MAX` cap, field
  whitelisting). Session required like every `/api` route.
- After completion the board refreshes: the overdue section empties and
  everyone's next due date is computed from today — 7 or 14 days per role,
  3 months for refreshers — verified end-to-end in headless Chromium and
  pinned in the scheduler tests.

## 1.1.2 — 2026-08-24 — two-tone gold and brown theme

Frontend-only restyle, round 2 — no logic, markup structure, RTL or test
changes.

- **Gold page background**: the full page background moved from light brown
  to a soft warm gold (#E3C078) — muted, not yellow-bright.
- **Brown cards on gold**: cards, list rows, the login card, modals and
  pills keep the warm light-brown surface (#4A3728), now reading as brown
  cards sitting on gold, with a darker warm card edge so they separate
  cleanly from the page.
- **Alerts stand out**: the deep saturated red (#C1271A) now FILLS the
  באיחור and רענון באיחור badges, the overdue pill and the error banner,
  with near-white text inside; the overdue section title uses a darker red
  (#8F1207) that contrasts hard against the gold page. Orange stays for
  warnings and first-month flags, gold for primary actions.
- **Primary buttons on gold**: the gold gradient darkened (#EDB44A →
  #C8821E) and gained a deep-gold border and subtle shadow so שבץ הדרכות
  and friends still pop against the golden page.
- **Two-way text contrast**: dark warm ink (#3A2712, muted #5D451F) on the
  gold background — page title, section headers, loading text; light ink
  (#FFF9F0, muted #D2BAA1) inside brown cards, modals and the topbar.
  Inputs inside cards sit on a darker field brown (#3A2A1C) so light text
  stays readable.
- Board and login screenshots of the new theme committed under
  docs/screenshots.

## 1.1.1 — 2026-08-24 — auth gate fixed, lighter warm theme

### Auth gate — PIN screen first, always

The board could render its shell and start data fetches before any PIN was
entered when a stored token existed, valid or not. Now nothing but the PIN
screen appears before a VERIFIED session:

- On page load the SPA shows ONLY the login view. A stored token is
  validated against the new `GET /api/session` (behind auth, returns
  `{ ok }` and nothing else) BEFORE any view is shown or any data fetch
  starts; `enterApp` is the single place either happens. A missing, stale
  or forged token keeps the PIN screen up and clears the stored value; a
  network failure counts as unauthenticated — fail-closed, the PIN submit
  retries.
- Server side, every `/api` route except `POST /api/login` now rejects
  unauthenticated requests: the unauthenticated `/api/health` was removed
  (Railway's healthcheck now hits `GET /` — see railway.json) and
  `/api/session` sits behind the same `requireAuth` as the data routes.
- Tests: the fail-closed suite now drives `/api/data`, `/api/guides`,
  `/api/session` and `/api/action` with no token, a garbage token AND a
  forged token — all must 401; plus `/api/session` happy path and a guard
  that no unauthenticated `/api/health` came back.

### Theme — several steps lighter

The warm-brown palette was near-black; surfaces lightened noticeably
(background #3B2B1D, cards #4A3728, elevated #5C4735) with stronger text
contrast (ink #FFF9F0, brighter muted/soft tones and borders). Red and
orange accents and the gold primary buttons and active states kept; RTL
and all functionality unchanged.

## 1.1.0 — 2026-08-24 — per-role cadences, clusters, refreshers, warm theme

The supervision model reworked from quarterly-per-guide to per-role
cadences. The staffing feed's `role` field (ASCII: `guide` /
`social_worker` / `house_manager` / `coordinator`) is authoritative and all
roles now appear on the board, not only guides.

### The new model

- **Cadences**: guide — every 14 days in GROUP sessions; social_worker —
  every 14 days individual; house_manager — every 7 days individual;
  coordinator — every 14 days individual.
- **30-day first-supervision rule**: everyone must complete a first
  supervision within 30 days of `start_date` — day 30 exactly is fine, day
  31 is overdue. Replaces the old 7-day new-guide rule everywhere,
  including the tests. People inside their first month are flagged
  prominently on the board and in the scheduler preview.
- **House clusters for group sessions**: kesaria = ofroni + rehab,
  raanana = asher + pardes + ramot. Internal house ids unchanged; display
  labels unchanged (קיסריה עפרוני, קיסריה ריהאב, רעננה אשר, רעננה הפרדס,
  רמות השבים). A group session belongs to a cluster, covers all its active
  guides, and attendance is marked per guide (checkbox row on the group
  session card, stored comma-separated, `setAttendance` action). Guides in
  houses outside every cluster (sde_eliezer, hq) are supervised
  individually on the same 14-day cadence.
- **Guide refreshers — רענון**: every 3 months per guide, individual, type
  `refresher` — a separate track that never satisfies the regular cadence
  and is never satisfied by it. The first refresher is due 3 months after
  `start_date`. The default instructor אולגה is seeded once into
  Supervisors (refresher-only, guides only; Settings key `seed.olga`
  records the seed so it never re-runs).
- **Supervisor capability flags**: delivers group sessions yes/no, delivers
  individual supervisions yes/no, delivers refreshers yes/no, plus the
  roles they can supervise. Legacy rows default to group+individual true,
  refresher false, all roles — existing supervisors keep working unchanged.
- **Scheduler שבץ — per-role generation**: one group session per cluster
  per 14 days assigned to a group-capable instructor (the most urgent
  member's due date drives the cluster date, a never-supervised member
  pulls it to today); individual sessions per person per their cadence;
  refreshers when due within 14 days. Existing completed sessions are
  respected when computing due dates; a track with a live planned session
  is skipped, never duplicated. Same-house preference and ratio-based load
  balancing against `max_per_quarter` kept. People or clusters no capable
  supervisor can absorb are listed as unassigned, never silently dropped.
- **Overdue view**: per-person next-due date and days-overdue, grouped by
  house, overdue first — with an alert section at the top sorted by days
  overdue.

### Data model — migration-safe, append-only

New columns APPENDED at the END of the header arrays only, never mid-array
(readers/writers are position-mapped). `ensureTabs_` now also appends the
missing header cells to a pre-migration sheet in place; existing rows keep
working — blank new cells read as safe defaults.

- **Hadrachot** gains `type` (group / individual / refresher; blank legacy
  cells read as individual), `cluster` (kesaria / raanana, group rows
  only) and `attendance` (comma-separated guide names). A group row has no
  single guide: `guide_name` and `house` are blank. `quarter` is kept as
  legacy bookkeeping; no cadence decision reads it.
- **Supervisors** gains `delivers_group`, `delivers_individual`,
  `delivers_refresher` and `roles`.
- The one-live-row-per-guide-per-quarter rule became one OPEN planned
  session per track: per cluster for group sessions, per person+type
  otherwise — completed history accumulates freely, the cadence needs it.
- `getFirstHadrachaStatus` counts done group sessions for every name on
  their attendance list; payload shape unchanged (name /
  firstHadrachaDone / firstCompletedDate only).

### Frontend theme

Restyled from the navy palette to a warm brown base with red and orange
accents and gold highlights for primary buttons and active states —
applied across all screens, states, badges and buttons. Dark-theme
contrast and RTL layout unchanged.

### Tests (`node --test`, 113 tests)

All cadence math rewritten: per-role next-due and days-overdue, the 30-day
boundary for every role, 3-calendar-month refresher math with day
clamping, cluster grouping and attendance-driven coverage, group session
generation per cluster, capability and role filtering, the אולגה seed,
attendance marking, and append-only header migration driven against
pre-migration sheets in a vm sandbox.

## 1.0.1 — 2026-08-22 — headless initial deployment

- New one-off workflow `create-deployment.yml` (`workflow_dispatch` only):
  creates the INITIAL Apps Script Web App deployment headlessly, so DEPLOY.md
  step 1.4 no longer needs the Apps Script editor. It verifies the manifest
  declares `webapp.executeAs: USER_DEPLOYING` + `webapp.access:
  ANYONE_ANONYMOUS` (clasp takes the web app config from the manifest),
  writes the `CLASPRC_JSON` credentials, `clasp push`es, runs `clasp deploy
  -d "production"`, and fails loudly unless clasp confirms a new VERSIONED
  deployment (`Deployed AKfyc…@<n>` — `@HEAD` does not count). The new
  deployment ID and `/exec` URL are printed prominently in the log and job
  summary with instructions to save them as the `DEPLOYMENT_ID` secret and
  `APPS_SCRIPT_EXEC_URL` variable. Ends with `clasp deployments` for the
  record and always removes the credentials from the runner, same as
  `deploy-apps-script.yml`; shares that workflow's concurrency group so a
  create never races a redeploy.
- DEPLOY.md step 1.4 rewritten around the headless flow (editor now the
  manual fallback), with a warning that re-running the one-off workflow
  mints ANOTHER deployment with ANOTHER `/exec` URL.

## 1.0.0 — 2026-08-19 — initial build

A new app for tracking hadrachot for madrichim across the network's 7 houses
(ramot, asher, ofroni, rehab, pardes, sde_eliezer, hq). Same architecture as
ezone-staffing: a Node.js Express `server.js` proxying a Google Apps Script
backend bound to a Google Sheet, a single-page Hebrew RTL frontend in
`public/index.html`, PIN gate, deployed on Railway from `main`, Apps Script
deployed via clasp CI on merge.

**This app carries NO salary or money data anywhere** — not in the sheet, not
in any endpoint, not in the UI. The validators whitelist fields, so a
financial field smuggled into any payload never reaches the sheet.

### Data model (Google Sheet `1CbAEhM2PVX7f9l-zmbjhBJBrtNcOAz_8UTRAJ1PLPG8`)

The backend creates its tabs automatically on first run. All header arrays
are APPEND-ONLY and position-mapped — readers/writers map columns by
position, so new columns go on the END only, never before an existing one.

- **Supervisors**: `id | name | houses | max_per_quarter | active | created_at`
  — `houses` is a comma-separated list of house ids the supervisor covers.
  Supervisors are deactivated, never deleted (hadracha rows reference them).
- **Hadrachot**: `id | guide_name | house | supervisor_id | quarter |
  scheduled_date | completed_date | status | created_at` — `quarter` is
  `YYYY-Qn`; `status` is a raw ASCII value `planned` / `done` / `cancelled`
  with Hebrew UI labels מתוכנן / בוצע / בוטל. One live row per guide per
  quarter, enforced on write.
- **Settings**: `key | value`.

Guides are NOT stored locally. They are fetched live from the staffing
backend's `getGuidesForHadrachot` feed via `STAFFING_GUIDES_URL` +
`HADRACHOT_READ_SECRET`, through `server.js` only (the browser never sees
the feed URL or secret). Fail-closed: while unconfigured, `/api/guides`
answers 503; any upstream failure is a generic 502 — never an empty roster,
which would read as "no guide needs a hadracha".

### Features

1. **Guides board** grouped by house, each guide showing current-quarter
   hadracha status, with an overdue section highlighted at the top.
2. **Quarterly cycle** by calendar quarter — every active guide needs one
   completed hadracha per quarter. All quarter math in `lib/scheduler.js`.
3. **New-guide rule** — a guide within their first calendar quarter must
   complete a first hadracha within 7 days of `start_date`. Exactly 7 days
   is NOT overdue — strict "exceeds", mirroring the staffing app's grace
   logic. The scheduler assigns new guides immediately with the deadline
   shown.
4. **Auto-scheduler** — שבץ רבעון — for each active guide without a hadracha
   this quarter, assigns a supervisor preferring same-house coverage and
   balancing load by the ratio of assigned hadrachot to each supervisor's
   quarterly max. Runs entirely in the frontend; the confirmed plan is
   posted as one `addHadrachotBatch`. Manual override per row (supervisor
   select + date picker). Guides no supervisor can absorb are listed as
   unassigned, never silently dropped.
5. **Completion flow** — tap בוצע with a date picker defaulting to today
   — with an undo: בטל סימון reopens a mistakenly-completed row.
6. **Supervisors management** — add, edit, deactivate, with live
   current-quarter load shown against each supervisor's max.
7. **Read-only status feed for the staffing app** —
   `doGet?action=getFirstHadrachaStatus` returns only guide name +
   `firstHadrachaDone: true` + first completed hadracha date, protected by
   its own `HADRACHOT_STATUS_SECRET` Script Property, fail-closed
   (property unset / secret missing / wrong / the main SHARED_SECRET → 401,
   never data). Payload shape matches the staffing app's
   `parseHadrachotStatus` contract.

### Architecture rules

- The Apps Script backend serves RAW rows only; all compliance, overdue and
  scheduling logic lives in the frontend (`lib/scheduler.js`, shared with
  tests, served at `/lib/scheduler.js` — the only lib module exposed).
- Input validation on all write endpoints, twice: `lib/validate.js` in the
  Express proxy and mirrored validators in `Code.gs` (defense in depth).
- No secrets in code — Script Properties (`SHARED_SECRET`, optional
  `SHEET_ID`, `HADRACHOT_STATUS_SECRET`) and Railway env vars
  (`APPS_SCRIPT_URL`, `SHARED_SECRET`, `APP_PIN`, `SESSION_SECRET`,
  `STAFFING_GUIDES_URL`, `HADRACHOT_READ_SECRET`) only. Both secret gates
  compare in constant time and fail closed when unset.
- Hebrew UI with no parentheses in Hebrew strings.

### Tests (`node --test`, 74 tests)

- Scheduler logic: same-house preference, load balancing by ratio, capacity
  → unassigned, skip-existing, inactive exclusion, weekly spread capped at
  quarter end, dedupe across houses.
- Quarter math: quarter-of-date boundaries, quarter start/end for all four
  quarters, year rollover, day arithmetic across month/year/leap boundaries.
- 7-day new-guide boundary: day 7 not overdue, day 8 overdue, planned does
  not satisfy, cancelled counts as nothing, first-quarter scoping.
- Auth fail-closed: token/PIN primitives, all API routes 401 without a
  token, both Apps Script secret gates 401 when unset/wrong/crossed.
- Endpoint field filtering: `/api/guides` relays only the `guides` key;
  `getFirstHadrachaStatus` carries exactly name / firstHadrachaDone /
  firstCompletedDate (Code.gs driven in a vm sandbox); `/api/action`
  forwards only sanitized payloads.

### CI

- `test.yml` — full suite on every PR and push to `main`.
- `deploy-apps-script.yml` — same clasp CI as ezone-staffing: pushes
  `apps-script/**` on merge to `main`, redeploys the EXISTING deployment
  (stable /exec URL), then the anonymous-access smoke check (JSON, not a
  Google sign-in page) with retries — plus a guard failing loudly while
  `.clasp.json` still holds the placeholder Script ID.
- `validate-workflows.yml` — YAML validation for workflow changes.
