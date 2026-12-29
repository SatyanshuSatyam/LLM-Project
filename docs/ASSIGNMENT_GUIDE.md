# Credex Web Development Assignment: Simple Page-by-Page Guide

This guide explains the eight-page assignment PDF in everyday language. It is detailed so you can use it to learn the project and prepare to explain your choices in an interview.

## Two kinds of instructions

- **Assignment requirement** means the PDF says a candidate must do it for the submission.
- **Our project choice** means a decision we made while building Meterwise. A project choice does not change what the PDF requires unless we deliberately decide to document a trade-off.

The assignment is written for a hiring candidate. Its line saying “No questions during the week” is an instruction from the assignment authors about the hiring exercise. Your request to use this chat as a mentor and ask questions is your instruction to me. I will keep helping you learn while we also record reasonable assumptions and honest decisions in the project documentation.

## The project in one simple story

Imagine a small shop has several helpers. Some questions are difficult and need the most experienced helper. Other jobs are simple, like sorting a list, and a less expensive helper can do them well. If the shop sends every job to the most expensive helper, it may waste money.

The assignment asks us to build a website that helps a company understand its AI model bill. The user describes the jobs their software sends to AI. The website estimates the current bill, compares models, checks ways to save money, and explains the trade-offs. It should show a useful result before asking for the user's email. If the person wants, they can save and share a private-information-free report.

The calculator must use ordinary, repeatable code for prices and savings. AI can help turn a human description into form fields, but AI must not invent the final arithmetic or decide the cost calculation.

---

## Page 1 — What the hiring exercise is and how it is judged

### What this page says

The PDF describes a three-step hiring process:

1. **Round 1:** build the project over six days. An AI-assisted first look is followed by a human review for people who pass.
2. **Round 2:** shortlisted people receive a smaller build that should take about two days. The assignment says it will be sent within three working days of the first deadline.
3. **Interviews:** candidates discuss and walk through their code with the team.

The PDF warns that automated review checks the shape of the submission. Correct file names and formats matter because missing or incorrectly named files may be filtered out before a person reviews the work.

The assignment is not only a programming test. It asks whether the candidate can find a user problem, make a useful product, and explain decisions.

### Deadline

The deadline is six days after the date the brief is shared, at 11:59 PM India Standard Time. The PDF does not give a release date inside its text, so the release date must come from the actual message that delivered it. Do not guess a calendar deadline from the PDF filename.

### What the reviewers look for

- **Discipline:** Did work happen across the week? Are commits and build-log entries spread across the days?
- **Product sense:** Can you explain who needs the tool, why they need it, and why they should trust the result?
- **AI judgment:** Did you use AI where it helps and normal, predictable code where it is safer? Does the app handle AI failure and control AI cost?
- **Programming:** Is the code readable, typed, testable, and sensibly divided into pieces?
- **Engineering:** Are Git, tests, continuous integration, accessibility, and deployment handled?
- **Thinking:** Are trade-offs thoughtful? Does the architecture explanation make sense? Is the retrospective honest and specific?
- **Entrepreneurial thinking:** Is there a believable way to find customers, earn money, and learn from real users?

### Example

If a cost number is wrong, good engineering is not just changing the number. You should be able to show where the price came from, which formula was used, and a test that catches the mistake next time.

### What this means for interviews

They may ask you to show a feature and explain why you made it that way. A working app matters, but being able to explain the decisions is part of the assignment itself.

---

## Page 2 — The customer problem and the first required feature

### The made-up company and business opportunity

Meterline is fictional. In the story, it sells companies blocks of API usage in advance at a discount. It also operates a gateway that can send each AI request to a less expensive model when that model is suitable.

The problem is that teams often choose one powerful model and keep using it for everything. They may use that model for easy jobs such as sorting or labeling, even when a smaller model might be enough. They may also miss provider discounts such as caching or batch processing. Their bill grows, but nobody has time to compare every job and model.

Our app is meant to help answer: “What does this team spend today, and what savings might be possible without choosing an unsuitable model?” Meterline hopes companies with large, inefficient AI usage will later ask about its paid service. That makes the app both a useful free tool and a way to meet possible customers.

### The user's journey

1. A person arrives from a post or community link, without an account.
2. They describe their AI use: model, request count, prompt size, response size, and task.
3. They see today's estimated cost, possible model alternatives, missed pricing options, and possible monthly and yearly savings.
4. After seeing the result, they may enter an email to save it. People with large potential savings can be offered a conversation with Meterline.
5. The report can have a link of its own and a preview image when shared.

There must be no sign-in wall. Do not demand an email before showing the result.

### Feature 1: Workload input

A **workload** is one kind of AI job the company runs. A user may have several. For example:

- A customer chat helper that runs throughout the day.
- A nightly job that labels new support tickets.
- A code helper used by engineers.

Each workload line must collect:

- **Provider and model:** which company's model is used now.
- **Requests per month:** how many times the AI is called in a month.
- **Input tokens per request:** roughly how much text is sent to the model. A token is a small piece of text; it may be a whole short word or part of a longer word.
- **Output tokens per request:** roughly how much text the model returns.
- **Task type:** chat, classification/extraction, summarization, code, RAG/Q&A, or agentic/multi-step.
- **Quality requirement:** must stay frontier, good enough is fine, or cheapest that works.
- **Repeated-prefix share:** how much of the prompt repeats across requests, such as shared instructions. Providers may discount repeated prompt text when caching is used.
- **Batch-eligible share:** how much work can wait up to 24 hours. Providers may discount requests that do not need an immediate answer.

The app must support currently available models from at least six provider groups listed in the brief: OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and at least one hosted open-weight model. An open-weight model is a model whose weights are made available under its terms; a hosted provider runs it for the customer. Include the strongest, middle, and smallest model in each provider when that provider offers them and prices can be sourced.

The form must remember entries after the page is reloaded. This is called persistence. In a simple first version, browser storage can remember the draft on that same device.

### Why ask for several lines?

One company's different jobs can have very different needs. A daily report summarizer may need many requests but simple answers; a coding agent may need fewer requests but more careful reasoning. Combining them into one average hides that difference.

---

## Page 3 — The one AI feature, the cost engine, and the results

### Feature 2: Plain-English intake (required AI feature)

Some users do not know token counts or model names. Give them a text box where they can describe their system in normal words. For example: “We have a support bot that gets about 40,000 chats each month, has a long shared instruction, and we run a nightly job to label 200,000 tickets.”

The AI should turn that description into the same structured workload fields used by the manual form. The response must follow a defined structure (such as JSON), and normal code must check that the data is valid before using it.

Show the extracted values to the user before calculating anything. Let the user correct them. Mark values the AI guessed instead of being told directly. This matters because “about 40,000” is an estimate, and “long shared instruction” is not an exact token count.

If the AI call fails, takes too long, or returns malformed information, show a clear message and let the person use the manual form. The calculator must still work if the AI feature is switched off.

Put the full prompts in `PROMPTS.md`, including the expected output structure, why the prompt is written that way, and approaches that did not work.

### Important AI boundary

The assignment requires AI for converting natural language into form data. It specifically says prices, cost math, and recommendations should be deterministic code. “Deterministic” means that the same valid inputs produce the same result each time. AI can misunderstand a description; it should not quietly make up the arithmetic.

### Feature 3: Cost engine

For every workload line, calculate and explain:

1. **Current monthly cost:** use published API prices per input and output token. Convert token totals into the provider's price unit, often dollars per million tokens.
2. **Model downgrade:** find lower-priced candidates whose quality tier fits the user's chosen requirement for that task. The assignment expects a source-backed reason for each tier.
3. **Prompt caching:** estimate savings when repeated prompt text is stored and reused, using the provider's real cache-read and cache-write prices. A repeated prompt alone does not automatically mean every repeated token is free; the calculation must account for provider rules and cache writes.
4. **Batch pricing:** estimate savings only for the portion the user says can wait, and only when that provider supports an applicable discount.
5. **Routing:** estimate savings if easy requests go to a small model while harder requests stay on the current model. State the assumed percentage split and explain why it is only an assumption.
6. **Committed capacity:** show the extra savings Meterline might add. The PDF tells candidates to assume a flat 20% off list price and say clearly that this is an assumption.

These savings levers can overlap. Suppose you first replace an expensive model with a cheaper one, then also claim the full caching savings from the old model. That would count savings on a model the user is no longer paying for. Pick and explain a calculation order so the same dollar is not saved twice.

The project must keep a written list of prices and sources in `PRICING_SOURCES.md`. Each rate needs an official source URL and the date it was checked. The project must explain its per-task quality tiers in `MODEL_TIERS.md`, with a public benchmark, leaderboard, or provider-documentation source for placements. Where evidence is weak, say where human judgment was used. “Model X is better” is not enough evidence.

### Feature 4: Results

The result screen should make the main answer easy to see:

- Current monthly cost.
- Optimized monthly cost.
- Estimated annual savings.
- A breakdown for each workload: current model, current cost, recommended change, savings, and one plain sentence explaining the reason.
- The top three model choices for each workload, with price, quality tier, and the trade-off.
- A chart showing the contribution of model downgrade, caching, batch, and routing.

The chart should not make the savings look more certain than they are. For example, separate direct provider discounts from estimates based on an assumed routing split.

If estimated savings are over $1,000 a month, feature Meterline as a way to capture additional savings. If estimated savings are under $50 a month or the setup is already efficient, say that honestly. Do not invent savings to sell a service. Offer a price-drop alert signup instead.

The page should look polished because people may take screenshots and share it.

---

## Page 4 — Leads, shareable reports, bonuses, and safety rules

### Feature 5: Lead capture and abuse protection

After results are visible, offer an optional email form. Company name, job role, and a rough monthly AI-spend range are optional extra details. Store the lead in a real backend such as Supabase, Firebase, Cloudflare D1, Neon, or Postgres.

Send a transactional email (an email automatically sent because of an action, such as “here is your report”) using a provider such as Resend, Postmark, or SES. Include a link back to the report.

Protect the form and AI endpoint from accidental or malicious overuse:

- **Rate limit by IP:** allow only a limited number of requests from one network address in a time window.
- **Maximum input length:** reject very long text before it consumes processing or AI money.
- **Hard daily LLM spend cap:** make sure all visitors together cannot spend more than $5 per day on the project's AI key. Explain what happens at the cap, such as turning off AI intake for the day while leaving manual input available.

Never put secret keys in GitHub or browser code. A browser is visible to visitors. AI calls must go through a server or serverless function, where the secret can stay private.

### Feature 6: Shareable result URL

Give every report a unique public link. The public version can show workload models, volumes, and savings, but must remove email and company name. Create a social preview image dynamically; it should show the savings figure and work with Open Graph and Twitter/X card tags.

This is a growth loop: a user shares a report, another person sees the preview, and that person may try the calculator. It should be designed intentionally, while keeping personal information private.

### Bonus ideas

These are explicitly after the required MVP works end to end:

- **Live spot-check:** let a person paste one real prompt and compare answers from the current and suggested model. Control use tightly because real model calls cost money.
- **Usage import:** take a CSV exported from an OpenAI or Anthropic console and fill in some form fields automatically.
- **Price-change alerts:** revisit saved reports when a provider changes prices and email people whose savings estimate changed.
- **Embeddable widget:** let a blogger put a small calculator on a page with a script tag.
- **Launch post:** write an announcement for a blog or X.

Bonus work should not delay the required features.

### Technology and performance constraints

- Use React, Next.js, Vue, Svelte, SolidJS, or plain JavaScript. Explain the choice in `ARCHITECTURE.md`.
- TypeScript is strongly preferred. If choosing JavaScript, explain why.
- Do not use site builders such as Wix, Webflow, Framer, or Bubble. Do not use a ready-made dashboard template.
- On the deployed mobile site, Lighthouse targets are at least 85 Performance, 90 Accessibility, and 90 Best Practices. Lighthouse is a tool that checks these qualities; the score needs to be measured on the deployed site.
- No secrets in the repository or client bundle.
- Visitors must not be able to spend more than $5 per day on the project's LLM key.

---

## Page 5 — What must be submitted and the first engineering documents

### Submission form

The candidate sends one Google Form response. The PDF says missing items mean automatic rejection. Include:

1. A public GitHub repository URL containing the required work.
2. A deployed, reachable website URL. A localhost screenshot is not a replacement.
3. All required root-level Markdown files with the exact names and formats below.

### `README.md`

This is the front door to the project repository. It must include:

- Two or three sentences about what the app does and who it helps.
- At least three screenshots and a demo video link.
- Quick-start instructions: install, run locally, deploy, and configure environment variables.
- A “Decisions” section with five trade-offs and why you chose each side.
- A link to the deployed site.

### `ARCHITECTURE.md`

Explain the main parts and how information travels through them. Include a system diagram using Mermaid or ASCII, the path from normal-language input to final report, why you chose your stack, how AI cost and delay stay bounded, and what would need to change to handle 10,000 reports each day.

For example, a diagram might show: person enters description → server calls AI → schema checks the answer → person reviews fields → cost engine calculates → report is saved or shared. This is an illustration; document the architecture that is actually built.

### `BUILD_LOG.md` (called the most important file in the PDF)

Write one entry for each of the six days, using the exact headings and fields in the assignment. The fields are:

- Date and day number.
- Hours worked.
- What shipped.
- What you learned.
- What blocked you.
- What you plan for tomorrow.

If you take a day off, write an entry with zero hours and a one-line reason. The assignment says honest notes score better than invented or padded ones. We should not invent your hours or claim you learned something you have not told me.

### `RETRO.md` (first four reflection questions begin here)

Answer each question in the requested range of 150–400 words:

1. Describe the hardest bug: what you first suspected, what you tried, and what fixed it.
2. Describe a decision you changed during the week and what evidence changed your mind.
3. Explain how the intake prompt changed. Show an input that broke an early version and how you repaired it.
4. Explain which AI coding tools you used, what jobs they did, what you did not trust them with, and one time a tool was wrong and you noticed.

These are personal reflections. Keep notes while working, but write the final answers from things that actually happened to you.

---

## Page 6 — Remaining written deliverables and automated checks

### Finish `RETRO.md`

Question 5 asks for a 1–10 self-rating on discipline, code quality, design sense, problem-solving, and product thinking. Give one sentence of reasoning for each rating.

### `TESTS.md`

List every automated test, the file where it lives, what it checks, and how to run it. The assignment requires at least eight tests:

- At least five tests for the cost engine.
- At least one test showing savings levers are not double-counted.
- At least two tests validating AI output.

The reviewers say they will run the tests, so the commands and files must be real and current.

### `.github/workflows/ci.yml`

This is a GitHub Actions configuration. It should automatically run lint, type-checking, and tests whenever code is pushed to the `main` branch. The latest commit should show green checks, which means the automated steps succeeded.

### `PRICING_SOURCES.md`

For every price used by the cost engine, record the model, input price, output price, official URL, and date checked. Include cache write/read rates when used. This lets another person trace a result back to its source instead of trusting a number with no evidence.

### `MODEL_TIERS.md`

Record quality tiers by task type. Add a source for each placement and say where you used judgment. Different jobs can need different levels: a simple fixed-label task may work with a smaller model, while a complicated multi-step task may need a stronger one. The tier must be a reasoned starting point, not a claim that every model is equally good.

### `PROMPTS.md`

Store the full AI prompts and output schema. Explain why the prompt is written the way it is and what earlier attempts failed. This makes the AI feature reviewable and helps another developer reproduce it.

### Marketing and business deliverables

The assignment evaluates entrepreneurial thinking alongside code. These documents should use evidence and clearly marked assumptions.

**`GTM.md` (300–700 words):**

- Name a specific target user by job and company stage, not just “AI startups.”
- Explain the moment that makes them need the tool and what they might search for.
- Name specific online communities or publications where they spend time.
- Explain concretely how to reach the first 100 users in 30 days without paid ads.
- Pick one distribution channel Meterline could use.
- Describe what good “week -1” measurements look like.

**`UNIT_ECONOMICS.md` (300–700 words):**

- Estimate the value of a customer to Meterline, with assumptions about contract size and margin.
- Estimate customer acquisition cost for each channel in the go-to-market plan.
- Calculate the report → sales call → paying customer conversion rates needed to make the idea profitable.
- Show what would need to be true for the tool to help Meterline reach $1 million annual recurring revenue in 18 months.
- Show the arithmetic. A rough, honest model is better than no model.

---

## Page 7 — Real conversations, landing page, metrics, and Git history

### `CUSTOMER_CONVERSATIONS.md`

Record three real conversations, each 10–15 minutes, with people who pay for LLM APIs, such as developers, founders, or engineering leaders. Each note should be 150–300 words and include:

- Name or initials.
- Their role and company stage.
- Approximate monthly spend on LLM APIs.
- At least three direct quotes.
- The most surprising thing they said.
- What that conversation changed in the product.

The PDF explicitly says these must be real and invented interviews are an instant rejection. A short honest note is better than a fictional polished story.

### `LANDING_COPY.md`

Write the text for the public home page:

- A headline of ten words or fewer.
- A subheadline of twenty-five words or fewer.
- Main button wording (the primary call to action).
- A social-proof section. Made-up example proof is allowed only if it is labeled as mocked.
- Five FAQ questions that real users might ask, including “Is my data stored?” and “How accurate is this?”

### `METRICS.md` (200–500 words)

Choose a North Star metric: one main number that shows whether the product is providing value. Explain why, list three input metrics that drive it, state what you would measure first, and name a number that would make you change direction. Because this tool may be used a few times per year, daily active users is not a good main metric.

### Git history rules

The assignment checks Git history automatically:

- Commits must appear on at least five distinct calendar days inside the six-day window.
- Conventional Commit messages are preferred, such as `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, and `chore:`.
- Messages should say what changed. “update” or “wip” is too vague. A message like “fix: fall back to manual form when intake JSON fails schema” explains the work.

This is why we should work in small pieces and commit genuine progress. Do not create fake dates or pretend a commit happened on a day it did not.

---

## Page 8 — How points are awarded and final rules

### 100-point evaluation rubric

- **Entrepreneurial thinking — 25 points:** go-to-market plan, unit economics, real conversations, landing-page copy, and product metrics.
- **Engineering skills — 15 points:** clean Git history, working CI, at least eight tests, deployment, and accessibility.
- **Thinking — 15 points:** thoughtful architecture, specific retrospective answers, and real trade-offs.
- **Programming — 15 points:** readable, well-typed code, useful abstractions, and a main user journey without bugs.
- **AI judgment — 10 points:** structured, checked intake; graceful fallback; controlled costs; and no AI in the arithmetic.
- **Cost engine quality — 10 points:** calculations and reasoning an engineer managing an AI budget can trust.
- **Discipline and effort — 10 points:** six dated log entries, commits on five or more days, and all six MVP features polished.

This shows that the business and user research sections together carry a lot of weight. The app alone is not the whole assignment.

### Ground rules

- AI coding tools are allowed and expected. Explain how you used them. A codebase generated all at once does not show what you understand.
- Three genuine customer conversations are required.
- Price and benchmark claims must have sources; reviewers may spot-check them.
- Do not add private dependencies, closed-source libraries, or hardcoded secrets.
- The assignment says not to ask its hiring team questions during the week; make reasonable assumptions and record them in `BUILD_LOG.md`.
- You own your code and may use it in your portfolio.

### What happens afterward

The company says it will respond within six days of the deadline about Round 2. Round 2 is a smaller, more constrained build lasting about two to three days. Interviews follow and include a walkthrough of both rounds and a discussion of one decision from the business plan.

---

## Assignment checklist in child-sized words

Think of this as building a helpful money calculator and then showing that it is safe, honest, and useful:

1. Let a person enter one or more AI jobs.
2. Remember their form if the page reloads.
3. Let AI help fill the form from normal words, but check everything and let the user fix it.
4. Keep a manual way to use the tool if AI is broken or unavailable.
5. Calculate prices with predictable code and sourced prices.
6. Compare models while respecting the user's quality needs.
7. Explain each possible saving and prevent counting the same saving twice.
8. Show results clearly and honestly, including when savings are small.
9. Let people optionally save or share a report without exposing their email or company name publicly.
10. Protect the AI key and keep spending under the $5 daily limit.
11. Deploy the site, write the required project and business documents, run at least eight tests, and make a healthy Git history.
12. Talk to three real users and record what you learned.
13. Explain your choices and AI use truthfully in the final reflection.

## How this relates to our Meterwise build so far

These are project decisions and progress notes, not extra instructions hidden in the PDF:

- We chose Next.js, React, and TypeScript.
- We used “Meterwise” as a working app name.
- The user chose estimated blended DeepSeek pricing in the calculator work.
- The learner asked to remove a separate review step, show the calculator and estimate together, and compare multiple workloads in one grouped table. The table now compares each workload separately.
- The implementation now includes manual and AI-assisted intake, deterministic pricing comparisons, cache/routing/batch/committed-capacity scenario math, per-task quality-fit rules, optional report storage/email, shared limits, privacy-safe public reports, social metadata, CI, and the business-document drafts. Remaining verification includes connecting a separate Supabase project and Resend sender, deployment, browser/mobile review, screenshots/demo, and user-supplied customer conversations and personal work/reflection evidence. Do not describe unverified external setup or user-supplied work as done.
- The current price catalog is an educational, dated catalog. Before submission, verify every model ID and price against official provider documentation for the actual submission week.

Use [HANDOFF.md](../HANDOFF.md) for the current coding state and next steps. This guide explains the assignment; it does not claim every listed requirement has been implemented.
