# Project handoff

## Project and deadline

Meterwise is the learner's Credex/Meterline LLM Cost Optimizer assignment, built with Next.js 15, React 19, and TypeScript. Workspace: `C:\Users\satya\Downloads\LLM Project`. The learner reports the deadline is 2026-12-21 (India time); the original brief itself did not specify its release date, so verify the exact submission cutoff with the learner. The learner is new to React and TypeScript and prefers learning walkthroughs after the day's implementation work.

## Current implementation

- Responsive landing page and one-page calculator with multiple workloads, local draft persistence, field validation, and AI-assisted workload intake with manual fallback.
- Dated cost catalog across six provider groups; deterministic current spend, model comparison, batch/cache/routing/committed-capacity scenarios, and per-workload model reasoning. DeepSeek uses the learner-selected 50/50 peak/off-peak blend. Official prices must be refreshed before release.
- AI intake runs server-side, uses strict structured output and application validation, and has a 2,500-character input bound, 1,200-token output bound, 15-second timeout, and `store:false`.
- Public report create/read endpoints, random-token report page, Open Graph and Twitter card metadata/image, and a calculator share-link UI.
- Supabase schema and server helper for RLS-protected reports/leads and atomic shared request limits. AI request reservation is $0.01 against a $5 UTC-day cap; shared public request limit is 10 per IP per 15-minute window. After the learner ran the SQL, read-only zero-row requests using the server credential returned HTTP 200 for `workload_reports`, `leads`, `ai_ip_limits`, `ai_daily_budget`, and `ai_request_reservations`. The connected Supabase MCP account only lists `rentflow`; do not touch that unrelated project.
- OpenAI is used only for optional natural-language workload intake. The model pricing catalog is stored in `src/lib/pricing.ts` and uses provider pricing sources; it is not refreshed live by OpenAI. Manual entry works without an OpenAI API key.
- Optional lead form and Resend email route are implemented in the current worktree. Real delivery requires Supabase setup, a Resend API key, verified sender, and production URL.
- Scripts, CI workflow, assignment/business docs, and project architecture docs exist. Current implementation changes are uncommitted. Lint, TypeScript, 16 unit tests, and the production build passed on 2026-12-20.

## Learner decisions

- Stack: Next.js, React, TypeScript.
- Cost display: estimated blended DeepSeek pricing (50/50 published peak/off-peak).
- Product flow: remove review page between calculator and estimate; show live estimate beneath inputs; compare all candidate models for every workload independently.
- Cache: editable requests per cache write, default 10.
- Routing: editable eligible share, explicitly a quality-validation scenario.
- Backend: Supabase, in a separate dedicated project.

## Assignment work still outstanding

### Requires external account/setup or user action

- Supabase setup is confirmed: read-only zero-row API requests returned HTTP 200 for all five expected tables in the dedicated project. The connected Supabase MCP account still lists only unrelated `rentflow`; do not touch that project.
- OpenAI intake is configured in Vercel Production using a secret sourced from local `.env.local`; the value must never be printed, committed, or pasted into chat. Resend remains optional and unconfigured.
- OpenAI and Resend credentials remain to be configured if those optional features are wanted. The learner must create the keys/sender in their accounts and enter the values directly into `.env.local`; do not request secret values in chat.
- Complete manual browser/mobile checks and mobile Lighthouse targets (85 performance, 90 accessibility, 90 best practices), collect screenshots and a demo recording, and put genuine public URLs in README/submission.
- Conduct three genuine 10–15 minute customer conversations and provide actual notes. No conversations may be invented or sent by the assistant without explicit authorization.
- Replace the clearly labeled sample drafts in `BUILD_LOG.md`, `CUSTOMER_CONVERSATIONS.md`, and `RETRO.md` with real dates/hours, actual interviews, and the learner's own reflections before submission.
- Assignment asks for commits on at least five distinct calendar days inside its six-day window. Current repository history has commits on Dec 17, 18, and 19, 2026 only. Do not rewrite commit dates or create fake work; report this constraint honestly.

### Remaining work

- Implementation and documentation changes are present for review in the current worktree, including report/email routes, separate Supabase configuration, per-task recommendation floors, updated dated pricing, and calculator/cache notes. Local automated checks passed; manual browser/mobile checks remain.
- Vercel project `meterwise-cost-optimizer` is linked to this workspace and to GitHub repository `SatyanshuSatyam/LLM-Project` on branch `main`. A production deployment is READY at `https://meterwise-cost-optimizer.vercel.app`; unauthenticated requests to `/` and `/calculator` returned HTTP 200. `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `RATE_LIMIT_HASH_SECRET`, `SITE_URL`, and `OPENAI_INTAKE_MODEL` are configured for Vercel Production. This deployment was uploaded from the local workspace; future pushes to the production branch can use Git deployments.
- `vercel curl` created an automation bypass secret for its authenticated check. Revoke that secret in Vercel Project Settings → Deployment Protection if it is not used by other automation. The public production domain returned HTTP 200 without it.
- Supabase setup is verified. `OPENAI_API_KEY` is configured as a hidden Vercel Production secret and the project was redeployed READY at `https://meterwise-cost-optimizer.vercel.app`. OpenAI API usage may be chargeable when credits do not cover it. Report delivery email still needs Resend; manual calculation works without OpenAI.
- Follow [docs/DEPLOYMENT_SETUP.md](./docs/DEPLOYMENT_SETUP.md) for exact dashboard paths and variable names.
- Confirm production site origin, report privacy, and secret handling; do not stage `.env.local`.
- Check provider pricing again on the actual submission date because provider catalogs and temporary rates can change.

## Current account setup request

The learner supplied the dedicated Meterwise Supabase URL and has a secret key stored in `.env.local`. The connected Supabase MCP account cannot see this project. Never ask for or repeat the secret in chat.

## Git and working tree

- Branch: `main`; remote `origin` is `https://github.com/SatyanshuSatyam/LLM-Project.git`; Vercel confirms this repository is connected to the project.
- Existing commits: Dec 17, Dec 18, and Dec 19, 2026. Current feature work is uncommitted. The current production deployment was created from the local worktree.
- `.env.local` is ignored by Git and contains Supabase URL/secret, a random rate-limit hash, and a Vercel OIDC token. Resend and OpenAI API key values are blank locally and in Vercel.
- Suggested commit after implementation review: `feat: complete report sharing and workload savings scenarios`.

## Documentation and run commands

- Assignment explained in child-friendly detail: `docs/ASSIGNMENT_GUIDE.md`.
- Local commands: `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build`.
- Node 24 is the documented runtime. PowerShell users should invoke `npm.cmd` because execution policy can block `npm.ps1`.

## AI-use record for the learner's retrospective

AI assisted with source research, implementation drafts, test drafts, and documentation. The learner supplied product decisions (especially per-workload comparisons, blended price, cache frequency, routing share, and Supabase). Record the learner's actual review, edits, tool use, mistakes found, and hours in their own words. Build-log reflections, customer conversations, and personal experience must come from the learner.
