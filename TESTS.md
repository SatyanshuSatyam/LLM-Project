# Automated tests

Run `npm.cmd test` on Windows or `npm test` on macOS/Linux. The tests use Node's built-in test runner and Node 24 type stripping.

## Cost engine (`tests/cost-engine.test.mjs`)

1. Calculates monthly and annual token costs.
2. Applies batch discounts only to the selected eligible share.
3. Uses the selected 50/50 DeepSeek peak/off-peak blend.
4. Does not invent a Groq batch discount.
5. Compares every priced model independently and identifies the lowest-cost quality fit.
6. Accounts for Gemini 4's 4,096-token cache threshold and leaves trailing tokens at standard rates.
7. Ranks multiple workloads independently using their own preferences.
8. Reconciles model, batch, cache, routing, and committed-capacity savings without double counting.
9. Rejects overlapping batch and routing shares.
10. Rejects unsupported models with no catalog price.
11. Applies task-aware minimum tiers for code and agentic tasks when `cheapest` is selected.

## AI intake validation (`tests/ai-intake.test.mjs`)

1. Accepts valid multi-workload output and keeps inferred-field labels.
2. Rejects a model that does not belong to the selected provider.
3. Rejects out-of-range numeric values.
4. Rejects batch/routing shares that exceed 100 percent combined.
5. Rejects empty drafts and unsupported inferred-field labels.

## CI

GitHub Actions runs `npm ci`, lint, typecheck, all unit tests, and the production build on every branch push and on pull requests targeting `main`. Any failing step makes the `CI / quality` check fail. The workflow has read-only repository permissions and cancels older CI runs for the same branch when a newer commit arrives.

The deterministic unit tests cover 16 rules across cost calculations and AI intake validation. They do not call OpenAI, Resend, or Supabase. The build step also checks that Next.js can compile the application for production. The live health check separately verifies that `/`, `/calculator`, and `/calculator/estimate` return successful HTTP responses. This is an availability smoke check; it does not submit forms or prove that paid/external integrations work.

## Production health monitoring

`.github/workflows/health-check.yml` runs every 15 minutes and can also be started from GitHub Actions with **Run workflow**. Each route gets up to three attempts with a short delay. A persistent failure makes the workflow fail and appear red in Actions. Each run writes `.health-check/health-check.log`, adds a human-readable summary, and uploads the log as an artifact for 30 days. The log includes UTC timestamps, URLs, HTTP status, duration, and attempt count; it contains no credentials.

GitHub Actions records and artifacts are the monitoring history. GitHub notifications depend on each user's repository notification settings. To make failed CI runs block merges, a repository administrator must add `CI / quality` as a required status check in the `main` branch ruleset. A workflow file cannot enforce this repository setting by itself.

## Coverage gaps

- Browser-level form interaction, responsive layout, and accessibility checks are not automated yet.
- API success paths using live OpenAI, Supabase report storage, and Resend are not exercised in CI because they require credentials and can incur cost or change remote data.
- Production route health does not verify dependency health or user-specific operations.

On 2026-12-29, all 16 unit tests passed; lint, typecheck, and the production build also passed locally. Local `/`, `/calculator`, `/calculator/estimate`, and `/calculator/review` routes returned HTTP 200. The public Vercel homepage and calculator also returned HTTP 200. Report save/read is blocked because Supabase returned HTTP 401 for the configured server key. AI intake was not called, email delivery is not configured, and Lighthouse/mobile review remains pending.
