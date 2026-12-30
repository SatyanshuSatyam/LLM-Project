# Project handoff

## Project state

Meterwise is the learner's Credex LLM Cost Optimizer assignment, built with Next.js 15, React 19, and TypeScript. The learner is new to React and TypeScript and wants the project explained in larger day-sized chunks, with learning review after implementation work.

The production site is [meterwise-cost-optimizer.vercel.app](https://meterwise-cost-optimizer.vercel.app/). The learner reported applying the schema to the dedicated Supabase project, and earlier read-only checks returned HTTP 200 for all five expected tables. The currently configured server key now returns HTTP 401. `OPENAI_API_KEY` was configured as a hidden Vercel Production secret. Never reveal or commit the local or hosted secret. The public homepage and calculator both returned HTTP 200 on 2026-12-29. A report-save attempt returned HTTP 503 because the current Supabase server key received HTTP 401 from the dedicated project.

## Implemented

- Responsive landing page and a single calculator page with multiple workload lines, input validation, local draft persistence, inline estimate updates, per-workload model comparisons, recommendation reasons, and a savings breakdown.
- Deterministic model cost catalog across OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq-hosted open-weight models. Provider prices and availability were checked against official docs on 2026-12-29; DeepSeek uses the user-selected 50/50 peak/off-peak blend. Recheck before any real budget decision.
- AI-assisted workload intake uses OpenAI Responses structured output, server-side validation, editable inferred values, a 2,500-character input bound, a 1,200-token output bound, a 15-second timeout, `store:false`, and manual fallback. It can incur API charges when credits do not cover it.
- Cost scenarios for model selection, batch, cache, routing, and the assignment's hypothetical 20% capacity offer. Traffic shares avoid double-counting; routing remains an assumption that needs quality testing.
- Public share-token reports and social metadata/image. Public reports store workload assumptions; lead contact data is separate. Lead storage works through Supabase. Report email delivery is not active because Resend credentials and a verified sender are not configured.
- RLS-protected Supabase schema, server-only access, HMAC IP hashes, 10 requests per IP per 15-minute window, and a shared $5 UTC-day AI budget using $0.01 request reservations.
- Root assignment docs, prompt/schema docs, business-plan docs, 16 unit tests, and a GitHub Actions workflow.
- GitHub CI runs lint, type checking, the full 16-test unit suite, and a production build on every branch push and pull requests targeting `main`. Production health monitoring checks the home page and calculator routes every 15 minutes, retries transient failures, and uploads a timestamped log artifact for 30 days.

## Work completed in this turn

- Compared the implementation and submission docs with the eight-page assignment guide derived from the PDF.
- Rechecked official provider pricing pages on 2026-12-29 and added Anthropic Claude Fable 5.2, Opus 5.6, and Sonnet 5.6 while retaining older 5.5 models for existing workload compatibility.
- Updated the model selector, prompt schema snapshot, pricing and tier docs, README status, architecture deployment notes, and this handoff.
- The Next.js 500 came from overlapping dev/build output in `.next`; after stopping the dev process, clearing that generated directory, building once, and starting production mode, all local app routes returned HTTP 200. On 2026-12-29, all 16 tests, lint, typecheck, and the production build passed locally. The public production homepage and calculator also returned HTTP 200. The current local catalog refresh has not been deployed. A report save/read integration check is blocked by HTTP 401 from Supabase for the configured server key.
- Added a retrying production route checker and a scheduled GitHub Actions workflow. The automated route check covers public availability only; it does not cover browser interactions, live service integrations, or the Supabase server key. A repository administrator still needs to make `CI / quality` a required check in the `main` ruleset for merge blocking. GitHub failure notifications depend on repository/user notification settings.

## Remaining assignment requirements

These require genuine learner evidence or a real account/action; do not invent them:

- Three real customer conversations (10-15 minutes each) and accurate notes/quotes.
- Actual dates, hours, shipped work, learning, and blockers for all six build-log days.
- The learner's own 150-400 word retrospective answers and self-ratings.
- Three screenshots and a real demo recording from the deployed build.
- Configure a Resend key and verified sender if report email is to be demonstrated.
- Correct the server credential in `.env.local` and Vercel Production, then verify report save/read. The current key received HTTP 401; do not paste the key into chat. AI intake needs a deliberate live run because OpenAI usage may cost money. Mobile/accessibility walkthrough and Lighthouse targets (85 Performance, 90 Accessibility, 90 Best Practices) remain unmeasured.
- Run the newly added workflows in GitHub after pushing these changes, confirm CI and scheduled health check are green, and configure `CI / quality` as a required check in branch rules if merge blocking is desired.
- Review whether repository commits satisfy the assignment's five-distinct-days rule. Existing history has recorded commits dated Dec 17, 18, and 19, 2026, with later work including Dec 29. Do not rewrite dates or manufacture commits.
- Replace or keep clearly labeled all sample-only customer/reflection content. Do not submit invented interviews or personal reflections as evidence.

## Deployment and safety notes

- Vercel project `meterwise-cost-optimizer` is connected to `SatyanshuSatyam/LLM-Project` on `main`; the current production deployment was uploaded from the local workspace.
- `OPENAI_INTAKE_MODEL` exists in Vercel but the route currently hardcodes `gpt-6-luna`; the variable is not used by code.
- OpenAI is used only for intake. It does not fetch model prices. Prices live in `src/lib/pricing.ts`; the cost engine is deterministic.
- The connected Supabase MCP view only lists unrelated project `rentflow`; do not use it. Local HTTP checks against the dedicated project using the configured key received HTTP 401.
- A Vercel automation bypass secret was created by a previous authenticated live check. Revoke it in Project Settings -> Deployment Protection if unused.
- `.env.local` is ignored by Git. Do not stage it.

## Run commands

Use Node.js 24 and PowerShell's `npm.cmd` commands:

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run health:check
```

## AI-use and handoff record

AI assisted with assignment analysis, source research, code drafts, implementation, and documentation. The learner supplied product choices including multi-workload comparison, the blended DeepSeek estimate, editable cache frequency/routing share, and a separate Supabase project. The learner should record their own review, edits, actual hours, conversations, mistakes noticed, and reflections in their own words.

Suggested commit message for this chunk: `ci: add quality gate and scheduled production health checks`
