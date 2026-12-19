# Project handoff

## Project

Meterwise is a new, educational six-day build of the Credex/Meterline LLM Cost Optimizer assignment. The assignment PDF is at `C:\Users\satya\Downloads\Web Dev Assignment 2026 Credex.pdf`.

## Current state (2026-12-19)

- Workspace was empty when work started; no existing handoff was supplied.
- Selected stack: Next.js 15, React 19, TypeScript, App Router.
- Learner has very little React experience and no TypeScript experience; defer the learning walkthrough and understanding questions until the end of each day's work. Each day should be organized into 3-4 substantial chunks.
- Created responsive Meterwise landing page and project configuration. Repo initialized with first commit `94983ab chore: scaffold Meterwise landing page` (also present on origin/main).
- Dependencies are now installed and `package-lock.json` exists. `npm.cmd run lint` and `npm.cmd run build` both pass after ESLint was configured to ignore generated `.next` files and `next-env.d.ts`.
- Localhost issue investigated: port 3000 was occupied by an unrelated process; a stale `.next` cache also caused an incorrect page response on an alternate dev port. Removed only the workspace's generated `.next` folder and confirmed a fresh dev server on port 3002 responds HTTP 200 with title `Meterwise — Make every model call count`. To use port 3000, stop the unrelated process first or use `npm.cmd run dev -- --port 3002`.
- Node v24.21.0 and Git 2.56.0 are available. PowerShell blocks `npm.ps1`; use `npm.cmd`.
- Added [docs/ASSIGNMENT_GUIDE.md](./docs/ASSIGNMENT_GUIDE.md), a detailed, plain-language explanation of all eight pages of the assignment. It separates the PDF's requirements from learner-approved Meterwise choices and marks MVP items that are not yet implemented.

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
- User chose an estimated blended DeepSeek price. Use an explicitly labeled 50/50 arithmetic average of peak and off-peak published rates (25% below peak), not a claim about their actual traffic mix. Keep this rate choice distinct from batch discounts.
- Catalog default: only show currently supported models with public API prices; document provider catalog gaps rather than inventing prices or quality tiers.
- Price basis: dated public list rates, with only separately documented cache and batch levers. The form's repeated-prefix percentage does not tell us cache hit/rewrite frequency; make this limitation and any provisional assumption visible in estimates.
- Sources consulted: OpenAI pricing (https://developers.openai.com/api/docs/pricing), Anthropic pricing (https://platform.claude.com/docs/en/about-claude/pricing), Gemini pricing (https://ai.google.dev/gemini-api/docs/pricing), Mistral pricing (https://docs.mistral.ai/inference/pricing), DeepSeek pricing (https://api-docs.deepseek.com/quick_start/pricing/), Groq supported models (https://console.groq.com/docs/models).

### Day 3 progress (2026-12-18)

- User selected estimated blended DeepSeek pricing; implement a labeled 50/50 peak/off-peak average for input cache-miss and output token rates. Cache-hit rates use the same arithmetic blend where a hit is modeled.
- Verified official batch terms: OpenAI, Anthropic, Google Gemini, and Mistral publish 50% batch discounts for eligible requests with delayed completion; do not apply this to DeepSeek or Groq without a published applicable price.
- Replaced stale model options with current publicly priced API models from six providers. Groq shows only GPT-OSS 120B/20B with published rates; DeepSeek has two priced families. No contract-only prices or extra tiers were invented.
- Added `src/lib/pricing.ts`, `PRICING_SOURCES.md`, and `MODEL_TIERS.md`; tier notes distinguish provider claims, benchmark evidence, and task-fit assumptions.
- Added `src/lib/cost-engine.ts` and `/calculator/estimate`. The engine calculates current-model token cost, applies batch discounts only to declared eligible share and supported models, labels the DeepSeek 50/50 blend, links to price sources, and does not combine discounts.
- Added five built-in Node unit tests for token math, eligible traffic batch math, DeepSeek blend, unsupported Groq batch discounts, and unknown model rejection.
- Verification completed after the single-page change: `npm.cmd test` passed (7/7), `npm.cmd run lint` passed, and `npm.cmd run build` passed. Legacy `/calculator/review` and `/calculator/estimate` routes now redirect to `/calculator`.
- On 2026-12-19, at the learner's suggestion, the results page was expanded to compare the same workload against all 17 currently priced models in the catalog. Rows are sorted by estimated monthly cost, identify the selected model as the baseline, show the delta from it, and link to official provider pricing. A note explains that equal token-count assumptions do not establish equal answer quality or output length.
- On 2026-12-19, the learner asked to remove the intermediate review step and keep calculation with inputs. `/calculator` now renders a live estimate beneath the inputs, recalculating on edits. Multiple workload cards display in two columns on wider screens.
- `/calculator/review` and `/calculator/estimate` now redirect to `/calculator` so old bookmarks lead to the one-page flow. The comparison is explained as a token-price estimate: same token counts across models do not predict quality, real output length, latency, or context compatibility.
- In response to the learner's request that the leading comparison vary by workload, comparisons are now calculated separately per workload. Each row uses that line's request volume, input/output mix, batch-eligible share, and quality preference. A single grouped table shows all 17 priced models for every workload, marks tier fit and the lowest-cost tier-compatible candidate, and shows the delta from that line's current model.
- Workload task type is displayed as context but does not yet alter candidate eligibility or cost ranking. Quality-tier constraints are a transparent product heuristic from `MODEL_TIERS.md`, not benchmark guarantees; the suggested candidate needs workload-specific evaluation.
- Added tests for independent 17-model comparisons and different per-workload quality constraints. `npm.cmd test` (7/7), `npm.cmd run lint`, and `npm.cmd run build` pass after this change.
- Official provider pricing pages were rechecked on 2026-12-19. The comparison treats catalog prices as dated list rates, and applies each model's supported batch savings only to the workload's eligible share.
- Pending modeling decision: repeated-prefix percentage alone cannot estimate cache reads/writes. Asked learner to choose between adding a “requests per cache write” field or using a labeled default of 10 requests per write. Do not include net cache savings until answered and cache-write terms are accounted for.
- Browser interaction on the revised one-page calculator has not been manually verified; only unit tests, lint, and production build were run.
- AI-use note for the eventual RETRO: the assistant researched first-party pricing/model sources, drafted the catalog, deterministic engine, UI, docs, and unit tests, and iterated on test/build errors. The learner chose DeepSeek blended pricing and proposed cross-model comparison plus a live one-page calculator. The learner's reflection: cost alone is insufficient; trust and capability matter, and more capable models may consider additional details that can affect the workload. Do not claim the learner authored or independently verified the generated code; ask what they reviewed/changed and how long the work took before writing personal reflections/build-log entries.

### Day 4 — Plain-English intake and results

1. Design intake schema and prompt; document full prompt.
2. Implement bounded server-side LLM call, validation, and manual fallback.
3. Build results summary, line comparisons, lever chart, and savings-specific messaging.
4. Add AI validation tests, walkthrough, commit.

### Day 4 progress (2026-12-19)

- Added optional plain-English workload intake. The browser sends the description to a server-side Next.js endpoint; the OpenAI key is never placed in client code. The description is bounded, not stored by Meterwise, and the manual form remains available.
- The server requests strict structured JSON, then independently checks provider/model pairing, allowed task and quality labels, numeric ranges, line count, and inferred-field labels before returning the draft. The UI labels every inferred value as an AI estimate and pauses calculation until the learner reviews and confirms it. A refusal, missing key, incomplete response, bad output, timeout, or API error shows a manual-entry fallback.
- Added `PROMPTS.md` with the prompt, schema, validation approach, and official documentation references. No real model request or prompt iteration was performed, so it records that rather than inventing results. Added `.env.example` for local configuration.
- The results panel now shows current and recommended monthly/annual estimates, savings, per-line comparisons across the model catalog, and a breakdown of model-change and batch savings. Quality-fit and lowest-cost tier-compatible options are marked per workload. Cache savings, routing savings, and Meterline committed-capacity discounts are explicitly shown as “Not estimated” because the available workload fields do not determine those values; no unsupported savings claim is generated. This carries forward the Day 3 cache-reuse question and means those assignment cost levers still need a modeled assumption/input.
- Official OpenAI Structured Outputs, Responses API, and prompt caching docs were consulted. The implementation follows strict schema output and `store:false`, while still validating business rules in application code. No API call was made, so live provider output is not verified and could incur cost if tested with a real key.
- Verification completed: all 11 `npm.cmd test` tests pass; `npm.cmd run lint` and `npm.cmd run build` pass. A production server returned HTTP 200 for `/calculator`, and a too-short `/api/intake` request returned HTTP 400 before reaching the model. Browser interaction and a real model response remain unverified.
- AI-use note for RETRO: AI drafted the intake prompt/schema, route, validation, results UI, tests, and docs, and consulted official provider documentation. No personal reflection or actual-hours entry has been invented; ask the learner what they reviewed and how long the work took before writing those deliverables.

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

Continue Day 4 review with the learner, then resolve the still-open Day 3 cache-reuse input/default and finish the unmodeled cache/routing/committed-capacity savings levers before claiming the complete assignment cost engine. Do not create a BUILD_LOG entry until actual hours/experience details are known; keep notes truthful.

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
