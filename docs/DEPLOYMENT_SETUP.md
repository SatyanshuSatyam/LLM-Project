# Production setup guide

This is a step-by-step setup for the learner’s dedicated Meterwise Supabase project and Vercel deployment. Keep keys in `.env.local` or Vercel’s secret environment-variable fields. Never send secret values in chat, commit them, or prefix them with `NEXT_PUBLIC_`.

## 1. Apply the database schema to the correct Supabase project

The target project supplied by the learner is `evpfbsqelrzroaursopl`, at `https://evpfbsqelrzroaursopl.supabase.co`. Do not use `rentflow`.

1. Open the [Supabase Dashboard](https://supabase.com/dashboard/project/evpfbsqelrzroaursopl) and confirm the project reference in the URL is `evpfbsqelrzroaursopl`.
2. Open **SQL Editor** and create a new query.
3. In this repository, open `supabase/setup.sql`, copy all of it, and paste it into the query.
4. Run it. This creates the report/lead tables, enables RLS, removes browser-role access, and creates the server-only limit functions.
5. In **Table Editor**, confirm `workload_reports`, `leads`, `ai_ip_limits`, `ai_daily_budget`, and `ai_request_reservations` exist.

Supabase documents the Dashboard SQL Editor in its [database guide](https://supabase.com/docs/guides/database/overview). The setup script is written to be safe to rerun for this project.

## 2. Confirm the local Supabase values

These are already present in the ignored `.env.local` file:

- `SUPABASE_URL=https://evpfbsqelrzroaursopl.supabase.co`
- `SUPABASE_SECRET_KEY=...` — the server-only `sb_secret_...` value; do not expose it to browser code.
- `RATE_LIMIT_HASH_SECRET=...` — a random value was generated locally; keep it private.
- `SITE_URL=http://localhost:3000` — correct for local development only; production needs the final Vercel URL.

Supabase’s [API key guide](https://supabase.com/docs/guides/getting-started/api-keys) says secret keys bypass RLS and must stay on the server. The app sends this key only from its server routes.

## 3. Add the app’s optional AI key

1. Sign in at [OpenAI Platform](https://platform.openai.com/).
2. Open the API project used for this assignment and go to **API Keys**.
3. Create a key for Meterwise. Copy it once into `OPENAI_API_KEY` in local `.env.local`; do not paste it into chat. The current intake route uses a model configured in code; `OPENAI_INTAKE_MODEL` is not currently read by that route.
4. API access/billing is separate from ChatGPT. If the API project has no billing or model access, AI intake may fail while manual calculator entry remains available.

OpenAI’s [project management guide](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) explains how to create project keys and adjust permissions.

## 4. Add optional report email

1. Sign in at [Resend](https://resend.com/).
2. Add and verify a domain you control. Follow the DNS instructions shown by Resend before sending from that domain.
3. In **API Keys**, create a key with sending permission, preferably restricted to the verified domain.
4. Store it locally as `RESEND_API_KEY`.
5. Set `RESEND_FROM` to an address on that verified domain, for example `Meterwise Reports <reports@your-domain>`.

Resend’s [Email API overview](https://resend.com/features/email-api) explains API keys and sending from verified domains. Leave email disabled until both values are configured.

## 5. Create the Vercel project and production deployment

Suggested project name: **`meterwise-cost-optimizer`**.

1. Sign in at [Vercel](https://vercel.com/).
2. Select **Add New → Project**, import `https://github.com/SatyanshuSatyam/LLM-Project`, and use the repository root as the project root.
3. Keep the detected **Next.js** framework and default build settings.
4. After the first deployment, record the generated production URL. Set `SITE_URL` to that exact HTTPS origin (for example, `https://meterwise-cost-optimizer.vercel.app`).
5. In **Project → Settings → Environment Variables**, add the values below to **Production** (and Preview too if you want working previews). Sensitive values should be added directly in the Vercel dashboard, not committed to the repo.
6. Redeploy after adding variables; Vercel applies changed environment variables to new deployments.

Vercel’s [environment variable guide](https://vercel.com/docs/environment-variables/managing-environment-variables) documents this flow and notes that a redeploy is needed for changed values to take effect.

### Required Vercel variables

| Name | Value source | Required for |
| --- | --- | --- |
| `SUPABASE_URL` | The dedicated project URL above | Reports and shared limits |
| `SUPABASE_SECRET_KEY` | Supabase project API Keys page | Server-side database access |
| `RATE_LIMIT_HASH_SECRET` | Existing local `.env.local` value | Hashed IP rate limits |
| `SITE_URL` | Final HTTPS Vercel production origin | Safe report and email links |
| `OPENAI_API_KEY` | OpenAI Platform project API Keys | AI-assisted workload intake |
| `OPENAI_INTAKE_MODEL` | Currently ignored by the intake route | Not currently used |
| `RESEND_API_KEY` | Resend API Keys | Report delivery email |
| `RESEND_FROM` | Address on the verified sending domain | Report delivery email |

`OPENAI_API_KEY`, `RESEND_API_KEY`, and `RESEND_FROM` are optional for deployment; their corresponding features need them. The app’s manual calculator does not require provider keys. Never configure the Supabase secret as a `NEXT_PUBLIC_` variable.

## 6. Verify after deployment

After schema and production variables are set, verify:

1. The landing page and calculator load on desktop and mobile.
2. Changing an input immediately updates all workload estimates.
3. Saving a report creates a working share link; reopening it shows only workload data, not lead contact details.
4. AI intake works when `OPENAI_API_KEY` is set, and manual entry still works if it is absent or fails.
5. Report email is delivered only when Resend is configured, using a verified sender.
6. Capture the assignment screenshots and demo only from the real deployed build. Record actual observations in the log; do not present the sample content in `BUILD_LOG.md`, `CUSTOMER_CONVERSATIONS.md`, or `RETRO.md` as real evidence.

## Current status and remaining blockers

- The learner reports running `supabase/setup.sql` on the dedicated project. Read-only zero-row API checks using the server credential returned HTTP 200 for all five expected tables: `workload_reports`, `leads`, `ai_ip_limits`, `ai_daily_budget`, and `ai_request_reservations`.
- Vercel project `meterwise-cost-optimizer` is linked and deployed from this workspace. Production URL: https://meterwise-cost-optimizer.vercel.app. The live domain returned HTTP 200.
- Vercel Production has `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `RATE_LIMIT_HASH_SECRET`, `SITE_URL`, `OPENAI_INTAKE_MODEL`, and the secret `OPENAI_API_KEY`. OpenAI intake is configured; it uses the model hardcoded in the current intake route. Resend remains optional and unconfigured. OpenAI API use may incur charges if no eligible API credits cover it.
- GitHub repository `SatyanshuSatyam/LLM-Project` is connected to the Vercel project on `main`. This production deployment was uploaded directly from the local workspace; future production-branch pushes can also trigger Git deployments.
- An automation bypass secret was created by the authenticated Vercel live check. Since the public production URL returned HTTP 200 without the bypass, revoke the unused secret in Vercel Project Settings → Deployment Protection.
- The build log, customer interview samples, and retrospective examples are labeled sample-only and must be replaced with actual evidence before assignment submission.
