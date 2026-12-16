# Project handoff

## Project

Meterwise is a new, educational six-day build of the Credex/Meterline LLM Cost Optimizer assignment. The assignment PDF is at `C:\Users\satya\Downloads\Web Dev Assignment 2026 Credex.pdf`.

## Current state (2026-12-17)

- Workspace was empty when work started; no existing handoff was supplied.
- Selected stack: Next.js 15, React 19, TypeScript, App Router.
- Learner has very little React experience and no TypeScript experience; explain new ideas in small steps and invite questions.
- Created the initial responsive Meterwise landing page and project configuration. No dependency installation, build, browser preview, or tests have succeeded yet.
- Node v24.21.0 and Git 2.56.0 are available. PowerShell blocks `npm.ps1`; use `npm.cmd`.
- `npm.cmd view next version` did not complete in the sandbox (likely restricted network), so dependencies still need installation/lockfile generation in an environment with registry access.

## Product / scope

Assignment MVP: multi-line multi-provider workload entry with persisted form state; natural-language extraction through a server-side LLM with schema validation and manual fallback; deterministic, sourced cost engine and explicit non-overlapping savings levers; results with top model comparisons and chart; lead capture with storage/email/rate limits/daily LLM cap; public privacy-safe report URLs and dynamic social preview.

Required submission docs include README, ARCHITECTURE, BUILD_LOG, RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS, PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS, plus CI workflow. Real customer interviews and the daily log/reflections must reflect the learner's actual work; never fabricate them.

## Decisions / assumptions so far

- Chosen Next.js + TypeScript because UI and server-side endpoints can live in one app. This assumes the learner is willing to learn gradually.
- Product working name is “Meterwise”; confirm/change with learner at a later meaningful naming checkpoint.
- Landing report values are explicitly illustrative and labeled as such; no real price/model claims have been made.
- Assignment deadline depends on actual release date, which is not provided. Avoid assuming Dec 17 is Day 1 of official timeline without checking with learner.

## Next chunk

1. Learner installs dependencies with `npm.cmd install` once registry access is available, then runs `npm.cmd run dev` and opens http://localhost:3000.
2. Review the landing page together and explain layout/component/CSS basics.
3. Decide if initial visual direction/name fits, then begin manual workload data model and input form.
4. Track actual hours, learning, blockers, and tomorrow's work for BUILD_LOG; update this handoff at each meaningful chunk.

## Local commands

- Install: `npm.cmd install`
- Develop: `npm.cmd run dev`
- Build: `npm.cmd run build`
- Lint: `npm.cmd run lint`

## Learning notes

- `page.tsx` is the home page. In Next.js App Router, `layout.tsx` wraps pages and sets shared document metadata/styles.
- `.tsx` means TypeScript with HTML-like JSX syntax. Static markup and `map` render repeated cards; current landing page has no state or backend.
- `globals.css` contains design tokens, layout, responsive breakpoints, and reduced-motion styling.
