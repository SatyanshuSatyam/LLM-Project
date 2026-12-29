# Architecture

## Overview

Meterwise uses Next.js App Router, React, and TypeScript. The UI and server endpoints live in one application. Cost calculations use deterministic TypeScript; AI only proposes workload fields from a description.

```mermaid
flowchart TD
  Visitor --> Form[Calculator form]
  Form --> Manual[Manual entry and validation]
  Form --> Intake[POST /api/intake]
  Intake --> OpenAI[OpenAI Responses API]
  OpenAI --> Schema[Strict structured response]
  Schema --> Review[Visitor reviews inferred fields]
  Review --> Engine[Deterministic cost engine]
  Manual --> Engine
  Engine --> Catalog[Dated provider pricing]
  Engine --> Results[Live comparison and savings]
  Form --> Local[Versioned browser storage]
  Results --> Reports[POST /api/reports]
  Reports --> DB[(Dedicated Supabase)]
  Results --> Leads[POST /api/leads]
  Leads --> DB
  Leads --> Email[Resend transactional email]
  Reports --> Public[Token report and social image]
```

## Request and data flow

1. The visitor enters one or more workloads manually or describes them in plain language.
2. The AI route limits descriptions to 2,500 characters, requests strict structured output, and validates the returned values against the supported provider/model and field catalog. It has a 15-second timeout, 1,200 output-token cap, no automatic retries, and uses `store: false`.
3. AI-proposed fields are labeled as estimates and must be reviewed. If AI is unavailable, manual entry remains usable.
4. The cost engine reads the dated public catalog, applies model selection, separate batch/routing/cache request shares, then the assignment's hypothetical committed-capacity reduction. AI does not calculate cost or choose the final recommendation.
5. Draft form data is stored in browser local storage. A user can save a shareable report to Supabase. The report contains workload assumptions only; lead contact details are stored separately. Resend can email the link after explicit user request.

## Stack and scale choices

Next.js with TypeScript keeps interactive pages and private server endpoints in one repository. React drives the form; types document the allowed fields and model catalog. The trade-off is extra framework learning and a need to keep server credentials out of client components.

For 10,000 reports/day, add monitoring and alerting, retention cleanup, report-read caching, queueing where appropriate, and load-test database indexes, hosting limits, and provider quotas. The current implementation has not been load-tested.

## Security, spend, and privacy

The dedicated Supabase schema enables RLS on all tables and has no browser policies. Only the server uses its secret key. IP addresses are HMAC-hashed before storage. An atomic database function enforces 10 public requests per IP per 15-minute window and reserves $0.01 per AI request against a shared $5 UTC-day budget. The reservation stays charged if the provider call fails, which is conservative and avoids undercounting uncertain calls. Missing configuration fails closed for AI and report writes.

The optional AI description is sent to OpenAI for extraction but is not stored by Meterwise. Public report pages omit lead email, company, role, and spend range. Configure all credentials as server-side environment variables at deployment; never commit them or prefix them with `NEXT_PUBLIC_`.

## Deployment

The app is deployed from the linked GitHub/Vercel project at `https://meterwise-cost-optimizer.vercel.app`. Production has the OpenAI intake key, dedicated Supabase settings, rate-limit secret, and site URL stored as server-side Vercel variables. The key is not part of the client bundle. Resend remains optional and is not configured, so live report-email delivery is not active. The public homepage and calculator returned HTTP 200 on 2026-12-29. A local report-save attempt failed closed because the current Supabase server key received HTTP 401. The latest local pricing changes have not been deployed. Email and mobile/accessibility flows still need manual walkthroughs. No load test has been run.
