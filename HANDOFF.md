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

### Day 1 — Foundation (code complete; learner walkthrough and actual-hours log pending)

1. Choose stack/product direction and scope assumptions (Next.js + TypeScript selected; name remains working name).
2. Create and polish initial landing page (done).
3. Verify local toolchain, lint, and production build; fix ESLint generated-file scope (done).
4. End-of-day walkthrough, questions, record actual work log, commit, and revise plan (pending).

### Day 2 — Workload input and product flow (code complete; learner walkthrough and actual-hours log pending)

1. Define typed workload/provider/model/task data and validation.
2. Build multi-line manual workload form and accessible controls.
3. Persist form state across reloads with versioned local storage and sensible recovery.
4. Connect landing CTA to calculator flow; review and commit.

### Day 3 — Sourced deterministic cost engine

1. Choose initial catalog scope and verify official provider prices and cache/batch terms.
2. Define quality tiers per task with sourced benchmark/provider references.
3. Implement deterministic calculations, levers, and explicit order preventing double counting.
4. Add engine tests and explain assumptions; commit.

### Day 3 research checkpoint (2026-12-18)

- Pricing/model sources checked against official provider documentation on 2026-12-18. No prices have been added to the application yet.
- The existing workload form catalog is stale: OpenAI's official pricing page now flags GPT-4.1 family rows as deprecated; Groq lists Llama 3.1/3.3 as Enterprise/Contact Sales, while its published token prices cover GPT-OSS 120B and 20B; DeepSeek's first-party token pricing page lists two API model families (V4.1 Flash and V4 Pro), and prices vary by peak/off-peak time.
- Mistral's official public table lists price data for Mistral Large 4, Small 4, Ministral 3 3B and other small models. Anthropic's model prices include prompt-length-sensitive Haiku 5.5 pricing. Google's current pricing includes Gemini 4 Carbon/Neon/Hydrogen and scheduled 2027 price/cache changes; dated Gemini 3.8 Flash introductory rates expire 2026-12-31.
- User has been asked to choose whether DeepSeek's baseline should use conservative peak prices or an estimated blended peak/off-peak rate, and how to represent providers with fewer than three publicly priced current models. Keep dependent catalog/model-tier implementation pending those choices; do not invent missing tiers or silently use unsupported prices.
- Recommended approach: calculate from dated standard/list rates, apply only separately documented levers; use DeepSeek peak prices as a conservative baseline absent request timing; show only publicly priced model options and document provider catalog gaps where official current catalogs have fewer than three.
- Sources consulted: OpenAI pricing (https://developers.openai.com/api/docs/pricing), Anthropic pricing (https://platform.claude.com/docs/en/about-claude/pricing), Gemini pricing (https://ai.google.dev/gemini-api/docs/pricing), Mistral pricing (https://docs.mistral.ai/inference/pricing), DeepSeek pricing (https://api-docs.deepseek.com/quick_start/pricing/), Groq supported models (https://console.groq.com/docs/models).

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

### Day 2 progress (2026-12-17)

- Added the typed workload model and an MVP working model list in `src/lib/workload.ts`.
- Added `/calculator` with multi-line manual input for provider/model, request volume, tokens, task, quality requirement, repeated-prefix share, and batch-eligible share.
- Workload drafts are saved to local storage under a versioned key and validated before restore. Invalid saved data is cleared with a status message.
- Linked the landing page CTA to `/calculator` and added responsive form styles.
- `npm.cmd run lint` and `npm.cmd run build` passed after replacing internal `<a>` navigation with Next.js `Link`.
- Live HTTP verification was inconclusive because a development process already occupying port 3002 stopped responding during route compilation; stop stale Next.js processes and restart on a free port before browser review.
- Model names in the input catalog are placeholders pending complete official model/pricing verification; don't treat them as recommendations or cost-engine data. Official model docs were consulted for initial naming only.
- Next: restart cleanly, manually verify add/edit/remove and reload persistence in browser, then walkthrough the code at today's end. Do not claim browser-storage interaction was verified until done.
- Follow-up chunk: added validation for non-empty workloads, positive integer token/request counts, bounded percentages, and a 20-line maximum. Saved model IDs must belong to the selected provider's working list.
- Added `/calculator/review`, which restores the browser draft and displays all workload assumptions for review before any calculation. The estimate action stays visibly disabled until the sourced cost engine exists. Added a recovery state when there is no valid draft.
- Validation errors are shown in an announced summary, and the form enforces the 20-workload cap. `npm.cmd run lint` and `npm.cmd run build` pass with `/calculator/review` included.
- Started a fresh server on port 3003 and confirmed HTTP 200 responses for `/`, `/calculator`, and `/calculator/review`. Server-rendered content and page title are present.
- Browser interaction checks (add/edit/remove, validation by clicking review, local-storage survival after an actual reload) remain unverified because no browser automation/GUI tool is available in this session. Learner should manually verify in `http://localhost:3003/calculator`.
- Day 2 coding plan is complete. End-of-day teaching recap delivered in conversation. Do not create a BUILD_LOG entry until learner reports actual hours and what they personally did; no browser interaction is claimed as verified.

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
- Day 3 price catalog must record the checked date and exact API model ID, standard rates, context-specific price tiers, cache/batch terms, and official URL. Do not reuse subscription/web app pricing for API calculations.
