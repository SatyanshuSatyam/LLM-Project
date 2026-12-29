# Build log — SAMPLE DRAFT, replace before submission

> **Not a factual day-by-day record yet.** The dates, hours, and mapping of work to days were not recorded. The feature summaries below are a sample organization of work visible in the project, not proof they shipped on these exact days. Replace each date, time, learning, and sequence with your own notes. Do not submit this sample as a completed log.

## Day 1 — date unknown (replace)

- **Hours worked:** Unknown; check your own records.
- **Sample work summary:** Started the LLM cost-estimator idea and identified the workload details a user needs to enter, such as monthly requests and input/output tokens.
- **Learning to replace with your own:** Example: token usage is one input to cost, but each model has its own input and output price.
- **Blocker:** Date and actual work for this day are unconfirmed.
- **Plan:** Confirm the day’s actual work before completing this entry.

## Day 2 — date unknown (replace)

- **Hours worked:** Unknown; check your own records.
- **Sample work summary:** Built the deterministic cost catalog and compared models, including the chosen equal blend for DeepSeek pricing.
- **Learning to replace with your own:** Example: an LLM should not do the calculator’s arithmetic; ordinary code makes the result repeatable.
- **Blocker:** Date and actual work for this day are unconfirmed.
- **Plan:** Confirm the day’s actual work before completing this entry.

## Day 3 — date unknown (replace)

- **Hours worked:** Unknown; check your own records.
- **Sample work summary:** Added multiple workloads, live estimates on the calculator page, and per-workload model comparisons with cache and routing assumptions.
- **Learning to replace with your own:** Example: recommendations should respect task needs, because the lowest price alone does not prove a model can do the job.
- **Blocker:** Date and actual work for this day are unconfirmed.
- **Plan:** Confirm the day’s actual work before completing this entry.

## Day 4 — date unknown (replace)

- **Hours worked:** Unknown; check your own records.
- **Sample work summary:** Added optional AI intake that turns a description into an editable workload draft, with validation and manual entry as a fallback.
- **Learning to replace with your own:** Example: AI can suggest form values, while validation and the learner’s review decide what enters the calculation.
- **Blocker:** No live prompt experiment has been recorded; do not invent one.
- **Plan:** Confirm the day’s actual work before completing this entry.

## Day 5 — date unknown (replace)

- **Hours worked:** Unknown; check your own records.
- **Sample work summary:** Added the report and lead-email flow and drafted a separate Supabase schema for saved reports and shared limits.
- **Learning to replace with your own:** Example: a public share link should contain only the report and should not expose a lead’s email.
- **Blocker:** The dedicated project’s report table is missing until `supabase/setup.sql` is applied.
- **Plan:** Apply the schema to the correct project and confirm report save/read works.

## Day 6 — date unknown (replace)

- **Hours worked:** Unknown; check your own records.
- **Sample work summary:** Updated source notes and assignment documentation, then ran lint, TypeScript, 16 unit tests, and the production build successfully.
- **Learning to replace with your own:** Example: successful unit tests do not prove a cloud database or deployed site works; those require live checks.
- **Blocker:** The connected Supabase integration only sees the unrelated `rentflow` project, and the Vercel deployment is not linked in this workspace.
- **Plan:** Connect the correct Supabase project, add production environment variables, deploy, and run the browser checks.

## Demo-blocker story — based on a real setup check

During a report-sharing check, the new project URL and server key authenticated, but the report-table request returned `PGRST205` because `workload_reports` was not present. The Supabase integration available to this workspace lists only `rentflow`, so applying the assignment schema through that integration would have targeted the wrong project. The demo blocker is therefore real: report saving cannot be shown until `supabase/setup.sql` is run in project `evpfbsqelrzroaursopl`. Replace this note with what you personally did and observed while resolving it.
