# Retrospective - fictional sample draft, replace before submission

> **This is sample language, not the learner's verified personal reflection.** Rewrite it in your own words, remove any sentence that does not match what you experienced, and keep the required 150-400 words for each of the first four answers. Do not submit a fictional draft as personal evidence.

## 1. Hardest bug (sample, 150-400 words)

The most useful debugging lesson in this project came from checking the report-sharing backend. An initial read-only request authenticated to the dedicated Supabase project, but the Data API returned `PGRST205` for `workload_reports`; the expected database schema was missing. The Supabase integration visible to this workspace only listed the unrelated `rentflow` project, so applying the schema through that integration risked changing the wrong database. Later, the learner reported running `supabase/setup.sql` in the dedicated project. Read-only checks then returned HTTP 200 for all five expected tables. A full report creation and reopen has not yet been recorded, so table access is not enough to claim the whole feature has been verified. That distinction changed how I describe the feature: configuration is not the same as end-to-end proof. This sample needs to be rewritten in my own words with the actual steps I took, what evidence I saw, and what fixed the problem.

## 2. A decision that changed (sample, 150-400 words)

At first, I thought the estimate might show one recommended model at the top and then explain its price. I changed that direction after thinking about how a team actually compares costs: a team can have several different jobs, and the best model for one job may not be the best for another. A classification workload may be fine on a low-cost model, while code review or a multi-step agent task needs a stronger capability floor. I also noticed that a separate review page would make users go back through multiple steps whenever they changed an assumption. The product direction became a single calculator page with live estimates and a comparison for each workload. In the estimate, the lowest price alone should not win automatically; the model has to meet the selected task and quality requirement. The user helped shape these decisions by asking why a cheapest model might still be a poor choice and by asking for comparisons across multiple models. This sample summarizes that product reasoning, but I should rewrite it with my own explanation of what convinced me and what trade-off I would choose differently today.

## 3. Intake prompt changes (sample, 150-400 words)

I have not recorded a live prompt experiment or a real failure from an earlier version, so I should not claim that a particular input broke the prompt. The design I can explain is that the model only drafts editable workload fields from a user description. It does not calculate money or decide which model is best. The server requests structured output with fields from the same model and form catalog that the calculator uses, then validates provider/model pairing, numeric ranges, percentages, workload count, and inference labels. This matters because structured JSON can still contain an unreasonable estimate. Values the user did not supply are marked as inferred so the user can correct them before calculating. Manual entry remains available if the model is not configured or its response is rejected. Once I run prompt iterations with real descriptions, I should add the actual input, observed output or failure, and the change I made. This example is intentionally honest about what has and has not been tested; I need to rewrite it after I personally exercise the intake.

## 4. AI coding tools (sample, 150-400 words)

I used an AI coding assistant as a mentor and pair programmer. It helped inspect the assignment, research sources, draft and change code, and update documentation. I supplied key product decisions: compare models for every workload, keep the estimate on the same page as the calculator, use a blended DeepSeek estimate, make cache frequency and routing editable, and use a separate Supabase project. I also asked questions when an explanation was unclear, especially about why the cheapest model might not fit a task. The assistant proposed and changed code, so I should not describe that as code I independently wrote. The last recorded lint, TypeScript, unit-test, and production-build checks were on 2026-12-20. The pricing catalog changed after that, so those old results do not verify the current files. I still need to understand the code well enough to explain the data flow and arithmetic in an interview. This draft is a sample based on the conversation, and I should rewrite it to accurately describe what I personally reviewed, changed, and learned.

## 5. Self-rating - sample only

These are example ratings, not the learner's actual self-assessment. Replace each rating and reason:

- **Discipline:** 5/10 - sample reason: implementation continued in chunks, but the daily hours and dated logs were not recorded.
- **Code quality:** 5/10 - sample reason: automated checks need to be rerun after the catalog change, and cloud/browser checks remain.
- **Design sense:** 6/10 - sample reason: the flow reflects the user's request for per-workload comparisons and immediate estimates.
- **Problem-solving:** 5/10 - sample reason: the dedicated schema is confirmed, but the full report journey still needs a manual walkthrough.
- **Product thinking:** 6/10 - sample reason: the design considers task quality, but still needs real customer interviews.
