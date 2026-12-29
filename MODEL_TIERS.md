# Model tiers and task fit

Checked 2026-12-29. This is a transparent starting policy for the estimator, not a universal quality leaderboard. A model's tier reflects first-party model positioning and public benchmark evidence where available. It must be validated on the user's actual prompts before production routing.

## Tiers shown to users

- **Frontier**: provider-designated strongest/high-capability option for complex reasoning, long-horizon work, or difficult coding.
- **Balanced**: provider-described general-purpose option for everyday tasks.
- **Economy**: provider-described smaller/low-cost option for simple or high-volume tasks.

These labels describe relative positioning within a provider's currently priced models. They do not mean equal capability across providers. If the user selects **Must stay frontier**, the estimator should preserve the frontier tier. **Good enough is fine** may consider balanced models. **Cheapest that works** may consider economy models only when the task is bounded and the user can validate quality.

## Task starting point

| Task | Must stay frontier | Good enough is fine | Cheapest that works |
| --- | --- | --- | --- |
| Chat | Frontier when answers need difficult reasoning or high consequence; otherwise evaluate balanced | Balanced | Economy for bounded FAQ/support with review |
| Classification / extraction | Frontier only for ambiguous/high-stakes labels | Balanced | Economy for fixed schemas and clear categories |
| Summarisation | Frontier for long, nuanced, high-stakes material | Balanced | Economy for short, templated summaries |
| Code generation | Frontier for architecture, debugging, or multi-file changes | Balanced for routine code tasks | Economy for simple snippets after tests/review |
| RAG / Q&A | Frontier for complex synthesis and conflicting sources | Balanced for grounded, sourced answers | Economy for direct retrieval and simple answer extraction |
| Agentic / multi-step | Frontier for long-horizon autonomy and recovery | Balanced for bounded workflows with checkpoints | Economy only for narrow, low-risk tools with strict limits |

This task table is product policy and engineering judgment, not a benchmark result. In code, a `cheapest` preference allows economy candidates for all tasks except code generation and agentic/multi-step work, which require at least balanced tier. A `good-enough` preference allows balanced or frontier, and `frontier` requires frontier. Routing remains a separate user-declared subset and is explicitly a quality-validation scenario. Do not present the cheapest candidate as equivalent without evaluation evidence.

## Source-backed examples in the MVP catalog

| Provider | Frontier example | Balanced example | Economy example | First-party basis |
| --- | --- | --- | --- | --- |
| OpenAI | GPT-6.3 Astra | GPT-6.2 Sol | GPT-6 Luna | [Model selection guide](https://developers.openai.com/api/docs/models) describes Astra for hardest projects, Sol for intelligence/cost balance, and Luna for cost-sensitive/high-volume work. |
| Anthropic | Claude Fable 5.2; Claude Opus 5.6 | Claude Sonnet 5.6 | Claude Haiku 5.5 | [Current model and pricing docs](https://platform.claude.com/docs/en/about-claude/pricing) position Fable for demanding reasoning, Opus for long-running agentic coding, Sonnet for speed/intelligence balance, and Haiku for high-volume latency-sensitive tasks. Older Opus 5.5 and Sonnet 5.5 remain in the catalog for compatibility. |
| Google | Gemini 4 Carbon | Gemini 4 Neon | Gemini 4 Hydrogen | [Gemini API pricing/model descriptions](https://ai.google.dev/gemini-api/docs/pricing) describes Carbon for complex reasoning, Neon for frontier-level intelligence across complex work, and Hydrogen for speed and everyday coding/agents. |
| Mistral | Mistral Large 4 | Mistral Small 4 | Mistral 5 Nano | [Model catalog and prices](https://docs.mistral.ai/inference/pricing) and [Mistral 5 Nano release notes](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview) support these placements. Nano is in public preview and positioned for high-volume, cost-sensitive reasoning; its preview status is disclosed in the product. |
| DeepSeek | V4 Pro | V4.1 Flash | V4.1 Flash | [Official pricing/model table](https://api-docs.deepseek.com/quick_start/pricing/) publishes two API model families. The catalog does not claim three tiers where only two priced families are present. |
| Groq hosted open weights | GPT-OSS 120B | GPT-OSS 120B | GPT-OSS 20B | [Groq supported model list](https://console.groq.com/docs/models) publishes prices for these two hosted GPT-OSS models; the tier assignment is a size/cost heuristic pending workload evaluation. |

## Benchmark evidence and limits

- [OpenAI's GPT-6.3 Astra announcement](https://openai.com/index/introducing-gpt-6-3-astra/) reports results on Terminal-Bench 4.1, FrontierCode-AA 2.0, and other evaluations. These tests cover selected coding/professional tasks, not every workload in this project.
- [Anthropic's Sonnet 5.5 announcement](https://www.anthropic.com/claude-sonnet-5-5) reports coding/agentic evaluations including Terminal-Bench and CursorBench and warns that benchmark scores capture only part of model capability.
- [Mistral's Large 4 announcement](https://mistral.ai/news/mistral-large-4/) reports coding and agentic evaluations. Vendor-run numbers and private benchmarks should be treated as evidence for those test setups only.
- Model comparisons can change with prompt, context length, reasoning mode, tools, and scoring criteria. Before enabling automatic routing, run a representative task set and compare task success, latency, and cost per successful result.

## Current implementation limit

The current estimate prices the user's selected model and applies its explicit batch-eligible share. The results also compare that same token volume across all currently priced catalog models, but do not switch models automatically or claim quality equivalence. Routing recommendations need a user-visible policy and representative evaluation data before they can be presented as reliable savings.
