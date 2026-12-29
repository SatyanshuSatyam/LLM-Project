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

GitHub Actions runs `npm ci`, lint, typecheck, tests, and the production build on pushes and pull requests targeting `main`. The unit tests make no paid OpenAI or Resend calls and do not access Supabase.

On 2026-12-29, all 16 unit tests passed; lint, typecheck, and the production build also passed locally. Local `/`, `/calculator`, `/calculator/estimate`, and `/calculator/review` routes returned HTTP 200. The public Vercel homepage and calculator also returned HTTP 200. Report save/read is blocked because Supabase returned HTTP 401 for the configured server key. AI intake was not called, email delivery is not configured, and Lighthouse/mobile review remains pending.
