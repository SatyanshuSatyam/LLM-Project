# Project handoff

## Project

Meterwise is a new, educational six-day build of the Credex/Meterline LLM Cost Optimizer assignment. The assignment PDF is at `C:\Users\satya\Downloads\Web Dev Assignment 2026 Credex.pdf`.

## Current state (2026-12-17)

- Workspace was empty when work started; no existing handoff was supplied.
- Selected stack: Next.js 15, React 19, TypeScript, App Router.
- Learner has very little React experience and no TypeScript experience; defer the learning walkthrough and understanding questions until the end of each day's work. Each day should be organized into 3-4 substantial chunks.
- Created responsive Meterwise landing page and project configuration. Repo initialized with first commit `94983ab chore: scaffold Meterwise landing page` (also present on origin/main).
- Dependencies are now installed and `package-lock.json` exists. `npm.cmd run lint` and `npm.cmd run build` both pass after ESLint was configured to ignore generated `.next` files and `next-env.d.ts`.
- Localhost issue investigated: port 3000 was occupied by an unrelated process; a stale `.next` cache also caused an incorrect page response on an alternate dev port. Removed only the workspace's generated `.next` folder and confirmed a fresh dev server on port 3002 responds HTTP 200 with title `Meterwise — Make every model call count`. To use port 3000, stop the unrelated process first or use `npm.cmd run dev -- --port 3002`.
- Node v24.21.0 and Git 2.56.0 are available. PowerShell blocks `npm.ps1`; use `npm.cmd`.

## Product / scope

Assignment MVP: multi-line multi-provider workload entry with persisted form state; natural-language extraction through a server-side LLM with schema validation and manual fallback; deterministic, sourced cost engine and explicit non-overlapping savings levers; results with top model comparisons and chart; lead capture with storage/email/rate limits/daily LLM cap; public privacy-safe report URLs and dynamic social preview.

Required submission docs include README, ARCHITECTURE, BUILD_LOG, RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS, PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS, plus CI workflow. Real customer interviews and the daily log/reflections must reflect the learner's actual work; never fabricate them.

## Decisions / assumptions so far

- Chosen Next.js + TypeScript because UI and server-side endpoints can live in one app. This assumes the learner is willing to learn gradually.
- Product working name is “Meterwise”; learner has not yet explicitly confirmed the name.
- Landing report values are explicitly illustrative and labeled as such; no real price/model claims have been made.
- Assignment deadline depends on actual release date, which is not provided. Avoid assuming Dec 17 is Day 1 of official timeline without checking with learner.

## Six-day plan (3-4 substantial chunks per day)

### Day 1 — Foundation (in progress)

1. Choose stack/product direction and scope assumptions (Next.js + TypeScript selected; name remains working name).
2. Create and polish initial landing page (done).
3. Verify local toolchain, lint, and production build; fix ESLint generated-file scope (done).
4. End-of-day walkthrough, questions, record actual work log, commit, and revise plan (pending).

### Day 2 — Workload input and product flow

1. Define typed workload/provider/model/task data and validation.
2. Build multi-line manual workload form and accessible controls.
3. Persist form state across reloads with versioned local storage and sensible recovery.
4. Connect landing CTA to calculator flow; review and commit.

### Day 3 — Sourced deterministic cost engine

1. Choose initial catalog scope and verify official provider prices and cache/batch terms.
2. Define quality tiers per task with sourced benchmark/provider references.
3. Implement deterministic calculations, levers, and explicit order preventing double counting.
4. Add engine tests and explain assumptions; commit.

### Day 4 — Plain-English intake and results

1. Design intake schema and prompt; document full prompt.
2. Implement bounded server-side LLM call, validation, and manual fallback.
3. Build results summary, line comparisons, lever chart, and savings-specific messaging.
4. Add AI validation tests, walkthrough, commit.

### Day 5 — Sharing, leads, and launch plumbing

1. Choose and configure backend/email approach; document environment variables.
2. Store leads/reports safely and add rate limits, input limits, and daily AI cap behavior.
3. Create privacy-safe public report URLs and dynamic social card metadata/image.
4. Deploy a review build and resolve issues; commit.

### Day 6 — Submission and polish

1. Complete automated tests, CI, accessibility/performance review, and final deploy.
2. Complete required truthful documentation and entrepreneurial deliverables.
3. Add screenshots/demo and verify public links/build/history requirements.
4. Final walkthrough, learner retrospective answers, handoff, and final commit.

## Next chunk

Finish remaining Day 1 work with the learner: run the app locally/view it, review the product assumptions/name, capture actual hours and experience, and do the requested end-of-day learning walkthrough. Do not create a BUILD_LOG entry until actual hours/experience details are known; keep notes truthful.

## Local commands

- Install: `npm.cmd install`
- Develop: `npm.cmd run dev`
- Build: `npm.cmd run build`
- Lint: `npm.cmd run lint`

## Learning notes

- `page.tsx` is the home page. In Next.js App Router, `layout.tsx` wraps pages and sets shared document metadata/styles.
- `.tsx` means TypeScript with HTML-like JSX syntax. Static markup and `map` render repeated cards; current landing page has no state or backend.
- `globals.css` contains design tokens, layout, responsive breakpoints, and reduced-motion styling.
- ESLint must ignore `.next/**`, `out/**`, `build/**`, and generated `next-env.d.ts`; otherwise lint scans generated bundles and produces irrelevant failures.
