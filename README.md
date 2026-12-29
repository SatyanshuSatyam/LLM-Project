# Meterwise

Meterwise is an educational LLM API cost estimator for teams that want to understand their token spend and compare priced models. It calculates estimates with deterministic code and can optionally turn a plain-language description into editable workload fields.

## Status

This is an in-progress assignment project. The calculator, optional AI intake, cost scenarios, report links, and lead/email path are implemented. Shared limits and persistence require a dedicated configured Supabase project; email requires a Resend key and verified sender. Deployment, browser verification, screenshots/demo, and learner-authored assignment evidence remain incomplete. Do not use it as a production budget quote.

## Screenshots and demo

- Screenshot 1: pending capture from the running app.
- Screenshot 2: pending capture of multi-workload comparison.
- Screenshot 3: pending capture of reviewed AI intake (requires configured API key).
- Demo video: pending recording.

## Run locally

Requirements: Node.js 24 and npm.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Next.js (usually `http://localhost:3000`). If port 3000 is occupied, use `npm.cmd run dev -- --port 3002`.

`.env.local` is ignored by Git. Set `OPENAI_API_KEY` for intake, then configure a dedicated Supabase project by running `supabase/setup.sql` in its SQL Editor and adding `SUPABASE_URL` plus its server-only `SUPABASE_SECRET_KEY`. Set `RATE_LIMIT_HASH_SECRET` to a random value of at least 32 characters. For email, set `RESEND_API_KEY`, a verified `RESEND_FROM`, and the deployed `SITE_URL`. Never commit secrets or expose them with a `NEXT_PUBLIC_` prefix. Manual entry works without provider credentials.

## Checks

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

## Deploy

1. Push the reviewed code to the GitHub `main` branch.
2. Import that repository into Vercel and select the Next.js framework preset.
3. Create a separate production Supabase project, run `supabase/setup.sql`, and add the production environment variables listed above in Vercel's project settings.
4. Add a Resend API key and verified sender if report email is enabled. Set `SITE_URL` to the final HTTPS URL.
5. Deploy, then verify the calculator, AI fallback, report save/read, email delivery, mobile layout, and metadata preview before sharing the URL.

The deployment URL is intentionally blank until a real deployment is live and checked. No real screenshot or demo recording is included yet.

## Decisions

1. **Next.js + TypeScript:** one app can provide interactive UI and a server-only AI route; the trade-off is framework learning overhead.
2. **Deterministic arithmetic:** price math is ordinary tested code, not an LLM answer; this is easier to reproduce and audit.
3. **AI intake is optional:** it helps users who do not know form fields, while manual input works when AI is unavailable.
4. **Review inferred values:** uncertain AI estimates are labeled and must be confirmed before calculation.
5. **Dated public list prices:** the catalog uses sourced API rates and explicit assumptions; it is not a provider quote and must be rechecked before real budgeting.

## Links

- Deployed site: pending deployment.
- Assignment explanation: [docs/ASSIGNMENT_GUIDE.md](./docs/ASSIGNMENT_GUIDE.md)
- Current build state: [HANDOFF.md](./HANDOFF.md)
- Test inventory: [TESTS.md](./TESTS.md)
- Production setup walkthrough: [docs/DEPLOYMENT_SETUP.md](./docs/DEPLOYMENT_SETUP.md)

## Supabase report setup

Public report links and shared AI limits use a dedicated Supabase project; do not reuse an unrelated project. Run [supabase/setup.sql](./supabase/setup.sql) in its SQL Editor and configure the server-only environment variables. Without Supabase settings, local calculator use remains available, while report saving and AI intake fail closed. Email additionally requires a Resend key and verified sender domain. No production project credentials are committed.

