# Customer conversations — fictional sample drafts only

> **These are invented examples, not interviews. Do not submit them as customer research.** Replace every sample below with three real 10–15 minute conversations with people who have personally managed LLM API usage. Do not invent names, quotes, spend, or feedback. Ask permission before taking notes; use anonymized roles when preferred. The sample quotes are fictional and must never be attributed to a real person.

## Interview plan

Talk to a developer, founder, or engineering leader who has personally seen or managed an LLM API bill. Ask permission to take notes and whether they prefer initials. Useful prompts:

1. Tell me about the last time you reviewed your LLM API bill. What triggered it?
2. How do you currently estimate spend by task or model?
3. Which costs or provider pricing details are hardest to understand?
4. Have you tried caching, batch processing, or model routing? What happened?
5. What evidence would you need before changing a model in production?
6. Would you share workload volumes with a calculator? What would make that feel safe?
7. What would make you ask Meterwise for help, if anything?

Record exact language, not a polished paraphrase presented as a quote. Separate what the person said from your interpretation.

## Sample 1 — fictional founder at a small SaaS company

**Fictional sample, not interviewed.** Example profile: founder of a five-person software company; invented monthly LLM spend: about $3,000. The invented scenario is that the founder notices the bill rose after a support assistant began handling more tickets. They can see total vendor spend, but they do not know how much belongs to support replies versus document summaries. They would want to compare a cheaper model only after checking answer quality on representative support conversations. A synthetic example of what a person might say is: “I can see the total, but I can’t tell which feature made it jump.” Another synthetic quote: “A lower number is not a win if my team has to fix more bad answers.” The invented surprise is that workload attribution may matter more than a provider leaderboard. A possible product response would be to keep separate workload cards and show the quality requirement beside each model comparison. Replace this whole story, including the spend and quotes, with real notes.

## Sample 2 — fictional engineer at a customer-support product

**Fictional sample, not interviewed.** Example profile: software engineer at a twenty-person customer-support product; invented monthly LLM spend: about $8,000. The made-up scenario is that a long system prompt repeats on every call, and the engineer has heard of prompt caching but is unsure how cache writes, minimum token thresholds, and expiration affect savings. An invented quote is: “The cache discount looks great until I learn the prompt misses the threshold.” Another fictional quote is: “Show me the assumptions, because the dashboard number is only useful if I can reproduce it.” The synthetic surprise is that a transparent calculation may be more valuable than a single savings percentage. A possible product response would be to expose repeated-prefix share, requests per cache write, and a note explaining that real cache hits can be lower than the estimate. Replace this sample with an actual interview and exact, permissioned notes.

## Sample 3 — fictional CTO at a developer-tools startup

**Fictional sample, not interviewed.** Example profile: CTO at a seven-person developer-tools startup; invented monthly LLM spend: about $1,500. The fabricated scenario is that they use a capable model for code assistance and a smaller one for categorization, but they are wary of automatic routing because a bad code answer can cost more than the token savings. A synthetic quote is: “For classification, cheap is fine; for code review, I want proof before I switch.” Another fictional quote is: “Tell me which workload you think is safe to move, and why.” The made-up surprise is that model choice depends strongly on task risk, even for one company. A possible product response would be to rank each workload independently and keep code and agentic workloads above the economy tier. Replace the whole sample with real notes and make clear which product change came from the interview.
