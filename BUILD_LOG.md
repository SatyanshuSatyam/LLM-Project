# Build log - SAMPLE DRAFT, replace before submission

> **This is not a factual day-by-day record.** The dates, hours, and mapping of work to days were not recorded. The feature summaries below are only an example organization of work visible in the project, not proof that they shipped on these exact days. Replace each date, time, learning, and sequence with your own notes. Do not submit this sample as a completed log.

## Day 1

- **Date and day number:** Day 1; date unknown, replace with your actual date.
- **Hours worked:** Unknown; check your own records.
- **What shipped (sample):** Started the LLM cost estimator idea and identified workload details a user needs to enter, such as monthly requests and input/output tokens.
- **What you learned (sample):** Token usage is one input to cost, but each model has its own input and output price.
- **What blocked you:** Date and actual work for this day are unconfirmed.
- **What you plan for tomorrow:** Confirm the day's actual work before completing this entry.

## Day 2

- **Date and day number:** Day 2; date unknown, replace with your actual date.
- **Hours worked:** Unknown; check your own records.
- **What shipped (sample):** Built the deterministic cost catalog and compared models, including the chosen equal blend for DeepSeek pricing.
- **What you learned (sample):** An LLM should not do the calculator's arithmetic; ordinary code makes the result repeatable.
- **What blocked you:** Date and actual work for this day are unconfirmed.
- **What you plan for tomorrow:** Confirm the day's actual work before completing this entry.

## Day 3

- **Date and day number:** Day 3; date unknown, replace with your actual date.
- **Hours worked:** Unknown; check your own records.
- **What shipped (sample):** Added multiple workloads, live estimates on the calculator page, and per-workload model comparisons with cache and routing assumptions.
- **What you learned (sample):** Recommendations should respect task needs, because the lowest price alone does not prove a model can do the job.
- **What blocked you:** Date and actual work for this day are unconfirmed.
- **What you plan for tomorrow:** Confirm the day's actual work before completing this entry.

## Day 4

- **Date and day number:** Day 4; date unknown, replace with your actual date.
- **Hours worked:** Unknown; check your own records.
- **What shipped (sample):** Added optional AI intake that turns a description into an editable workload draft, with validation and manual entry as a fallback.
- **What you learned (sample):** AI can suggest form values, while validation and the learner's review decide what enters the calculation.
- **What blocked you:** No live prompt experiment has been recorded; do not invent one.
- **What you plan for tomorrow:** Confirm the day's actual work before completing this entry.

## Day 5

- **Date and day number:** Day 5; date unknown, replace with your actual date.
- **Hours worked:** Unknown; check your own records.
- **What shipped (sample):** Added the report and lead-email flow and drafted a separate Supabase schema for saved reports and shared limits.
- **What you learned (sample):** A public share link should contain only the report and should not expose a lead's email.
- **What blocked you (historical sample):** The dedicated report table was missing until `supabase/setup.sql` was applied in the correct project. The learner later reported running the SQL, and read-only checks confirmed all five required tables. A report save/read attempt on 2026-12-29 failed closed because Supabase returned HTTP 401 for the configured server key.
- **What you plan for tomorrow:** Replace this sample with the actual date, time, actions, and what you personally verified.

## Day 6

- **Date and day number:** Day 6; date unknown, replace with your actual date.
- **Hours worked:** Unknown; check your own records.
- **What shipped (sample):** Updated source notes and assignment documentation. The assistant ran lint, TypeScript, 16 unit tests, and a production build on 2026-12-29; all passed locally after the catalog refresh.
- **What you learned (sample):** Successful unit tests do not prove that a cloud database or deployed site works; those require live checks.
- **What blocked you (historical sample):** The connected Supabase integration only saw unrelated `rentflow`, which was not safe to use. Later, the dedicated project was configured and the site deployed. The actual day and hours for that work are not known from this draft.
- **What you plan for tomorrow:** Replace this sample with the actual date, time, deployment work, and manual checks you personally performed.

## Demo-blocker story - based on a real setup check, later resolved

During an initial report-sharing check, the new project URL and server key authenticated, but the report-table request returned `PGRST205` because `workload_reports` was not present. The connected Supabase integration listed only unrelated `rentflow`, so using it would have targeted the wrong project. The learner later reported running `supabase/setup.sql` in the dedicated project, and read-only checks returned HTTP 200 for all five required tables. A real report creation and reopen has not yet been recorded. This is a sample story of the observed blocker and resolution; replace it with your own chronology and reflection before submission.
