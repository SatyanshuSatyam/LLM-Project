# Production setup guide

This guide covers the dedicated Meterwise Supabase project and Vercel deployment. Keep keys only in ignored `.env.local` or the Vercel secret environment-variable fields. Never send secret values in chat, commit them, or use a `NEXT_PUBLIC_` prefix.

## 1. Supabase database

The project supplied for Meterwise is `evpfbsqelrzroaursopl` at `https://evpfbsqelrzroaursopl.supabase.co`. Do not use the unrelated `rentflow` project.

The learner reported running [`../supabase/setup.sql`](../supabase/setup.sql) in the dedicated project's SQL Editor. It creates the report and lead tables, enables RLS, removes browser-role access, and creates shared rate-limit and AI-budget functions.

## 2. Correct the server key

The local `.env.local` has the right project URL, but the current `SUPABASE_SECRET_KEY` received HTTP 401 from the project's REST API on 2026-12-29. A report-save attempt therefore returns 503 safely. The MCP integration connected to this workspace does not expose the dedicated project; it only lists `rentflow`.

1. Open [the dedicated project's API Keys settings](https://supabase.com/dashboard/project/evpfbsqelrzroaursopl/settings/api-keys).
2. Copy the active **Secret key** for this project. Do not use the publishable key in the server-only setting.
3. Replace `SUPABASE_SECRET_KEY` in `.env.local` without pasting it into chat.
4. Replace the Production `SUPABASE_SECRET_KEY` in Vercel and redeploy after the other required work is ready.
5. Restart the local server, then verify that report save and reopen work. Do not call this complete until that check succeeds.

The app sends this key only from server routes. Supabase documents secret-key handling in its [API key guide](https://supabase.com/docs/guides/getting-started/api-keys).

## 3. OpenAI intake

`OPENAI_API_KEY` is stored as a server-side Vercel Production secret and is present in local setup. The current route uses `gpt-6-luna` in code; `OPENAI_INTAKE_MODEL` is not read. OpenAI API access and billing are separate from ChatGPT. A live intake request may incur API charges. Manual calculator entry remains available.

See OpenAI's [project management guide](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) for project keys and permissions.

## 4. Optional report email

Email needs a Resend account, a verified sending domain, a restricted API key, and a sender address on that domain. Add `RESEND_API_KEY` and `RESEND_FROM` locally and in Vercel Production. Do not enable email until both are set.

See [Resend's Email API overview](https://resend.com/features/email-api) for its sending requirements.

## 5. Vercel Production variables

The Vercel project is `meterwise-cost-optimizer` and the production URL is `https://meterwise-cost-optimizer.vercel.app`.

| Variable | Source | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Dedicated project's URL above | Reports and shared limits |
| `SUPABASE_SECRET_KEY` | Dedicated project's active Secret API key | Server-side database access |
| `RATE_LIMIT_HASH_SECRET` | Existing local secret, same value in Vercel | HMAC IP hashes |
| `SITE_URL` | `https://meterwise-cost-optimizer.vercel.app` | Public report and email links |
| `OPENAI_API_KEY` | OpenAI Platform project API Keys | Optional AI intake |
| `RESEND_API_KEY` | Resend API Keys | Optional report email |
| `RESEND_FROM` | Address on the verified sending domain | Optional report email |

The current local catalog refresh is not deployed yet. Redeploy when the remaining configuration is ready. Vercel explains this in its [environment variable guide](https://vercel.com/docs/environment-variables/managing-environment-variables).

## 6. Verification checklist

After correcting the Supabase key:

1. Open the deployed landing page and calculator on desktop and mobile.
2. Change calculator inputs and confirm the estimate updates.
3. Save a report, reopen its link, and verify that lead contact details are absent.
4. Exercise AI intake only when ready for a potentially billable API request; confirm manual entry still works.
5. If Resend is configured, send a test report to an address you control.
6. Measure mobile Lighthouse scores, capture three genuine screenshots, and record the demo from the deployed build.
7. Replace the clearly labeled sample build log, customer-conversation drafts, and retrospective with your own evidence.

## Current verification (2026-12-29)

- Local `/`, `/calculator`, `/calculator/estimate`, and `/calculator/review` routes return HTTP 200 after a clean production build and restart.
- The public Vercel homepage and calculator return HTTP 200. The local catalog changes have not been deployed.
- All 16 unit tests, lint, typecheck, and production build pass locally.
- Supabase rejected the current local server key with HTTP 401; report save and the shared rate-limit RPC remain blocked until the key is replaced.
- Resend is not configured. AI intake was not called. Lighthouse and the full mobile/accessibility walkthrough are unmeasured.
- One landing-page screenshot is captured at [`screenshots/landing-desktop.png`](./screenshots/landing-desktop.png). The other screenshots and demo video are still needed.
- Real customer interviews, actual work hours/dates, and personal retrospective answers must come from the learner. The current files label examples as samples.
- The repository history currently shows commits on Dec 17, 18, 19, and 29, 2026. Do not manufacture or backdate commits to claim the assignment's five-day history requirement.
