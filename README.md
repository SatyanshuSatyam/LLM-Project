# Meterwise LLM Cost Optimizer

Meterwise helps engineering and platform teams estimate monthly LLM API spend by workload. It compares priced models and cost scenarios while showing assumptions, quality-fit limits, and possible savings; all arithmetic is deterministic code.

## Live site and current status

- Production: [meterwise-cost-optimizer.vercel.app](https://meterwise-cost-optimizer.vercel.app/)
- AI-assisted intake is configured in Vercel Production. The API key is a server-side secret; OpenAI API usage can be chargeable when account credits do not cover it. The latest local model-catalog refresh is not deployed yet.
- The dedicated Supabase project and schema were set up. During local report-flow verification on 2026-12-29, Supabase rejected the current server key with HTTP 401, so saving a report fails closed until the key is corrected in local and Vercel Production settings.
- Email delivery is not active yet because a Resend key and verified sender have not been configured. Public report links work independently of email delivery.
- Still needed before final assignment submission: three real screenshots, a demo video, three real customer conversations, the learner's actual daily hours and reflections, a personal retrospective, and review of the required Git-history dates. Clearly labeled samples are not completed evidence.

## Screenshots and demo

The assignment requires three screenshots and a demo video. One deployed landing-page screenshot is captured; the remaining visual evidence still needs to be recorded:

- Landing page from the deployed site: [landing-desktop.png](./docs/screenshots/landing-desktop.png).
- Multi-workload comparison: pending real capture.
- Reviewed AI intake: pending real capture and learner review.
- Demo video: pending recording.

## Run locally

Requirements: Node.js 24 and npm.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Next.js, usually `http://localhost:3000`. If port 3000 is occupied, run `npm.cmd run dev -- --port 3002`.

Copy `.env.example` to `.env.local` and fill in local values. `.env.local` is ignored by Git. `OPENAI_API_KEY` enables optional intake; manual entry works without it. Reports and shared AI limits need `SUPABASE_URL`, the server-only `SUPABASE_SECRET_KEY`, and a `RATE_LIMIT_HASH_SECRET` of at least 32 characters. Run [`supabase/setup.sql`](./supabase/setup.sql) in the dedicated Supabase SQL Editor. Email also needs `RESEND_API_KEY`, a verified `RESEND_FROM`, and `SITE_URL`. Never commit keys or expose server secrets with a `NEXT_PUBLIC_` prefix.

## Automated checks

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

The 16 unit tests, lint, TypeScript check, and production build passed locally on 2026-12-29. The local model-catalog refresh still needs a deployment after the remaining checks and credential repair.

GitHub Actions runs those quality checks for every branch push and for pull requests into `main`. A separate production health check runs every 15 minutes against the homepage and calculator pages. Open the **Production health check** workflow in GitHub Actions to see the run summary or download its timestamped log artifact (kept for 30 days). Manual runs are available with **Run workflow**. CI only blocks merges after a repository administrator marks `CI / quality` as a required check in the `main` branch ruleset.

## Deploy

The repository is connected to the Vercel project and GitHub `main`. Production environment variables are managed in Vercel; a new deployment is needed after changing them. See [`docs/DEPLOYMENT_SETUP.md`](./docs/DEPLOYMENT_SETUP.md) for project-specific setup and verification details.

## Decisions

1. **Next.js + TypeScript:** one app provides the interactive form and server-only API routes; the trade-off is extra framework learning overhead.
2. **Deterministic cost math:** ordinary code makes the same assumptions reproduce the same estimate; an LLM is kept out of arithmetic and final recommendations.
3. **Optional AI intake:** plain language can help create a draft, while manual entry stays available when AI is off, unavailable, or out of quota.
4. **Review inferred values:** AI estimates are labeled and reviewed before calculation, trading a little speed for clearer assumptions.
5. **Dated published prices and explicit scenarios:** sources and assumptions make comparisons auditable, but estimates may differ from invoices and should be checked before a real migration.

## Project documents

- [Architecture](./ARCHITECTURE.md)
- [Pricing sources](./PRICING_SOURCES.md)
- [Model tiers](./MODEL_TIERS.md)
- [Prompt and schema](./PROMPTS.md)
- [Test inventory](./TESTS.md)
- [Assignment guide](./docs/ASSIGNMENT_GUIDE.md)
- [Handoff](./HANDOFF.md)
- [Production setup](./docs/DEPLOYMENT_SETUP.md)
