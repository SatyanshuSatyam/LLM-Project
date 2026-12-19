# Pricing sources

All values below are USD per million tokens for paid API usage. Prices and model availability were rechecked against official pages on 2026-12-19. This is a point-in-time estimate, not a quote. Check each source again before presenting a real budget.

## Catalog and calculation choices

- Model identifiers and displayed names are in [`src/lib/pricing.ts`](./src/lib/pricing.ts). The calculator uses provider list prices, not consumer subscriptions.
- DeepSeek's standard is an estimated equal blend of published peak and off-peak rates: `(peak + off-peak) / 2`. This is user-selected and is not a measured account traffic mix. Both input cache-miss and output rates use the blend. Cache-hit input uses the blended hit rate.
- Eligible batch traffic is costed at the provider's published discounted token rates where a public 50% discount is documented (OpenAI, Anthropic, Gemini API, Mistral). The workload asks whether requests can wait up to 24 hours. No batch discount is inferred for DeepSeek or Groq.
- Calculations use per-request input/output tokens times monthly request count. For providers with input-length price tiers (Anthropic Haiku), this MVP assumes prompts fall within the first listed input tier. Long-context requests can cost more.
- Cache savings require both a cache read price and a cache write/storage estimate. A repeated-prefix percentage alone is insufficient. The app must disclose its reuse/write assumption, and should avoid claiming net cache savings until that assumption is explicit.
- This catalog shows only publicly priced models selected for this MVP. Provider catalogs may include additional models or contract-only rates.
- The results page compares each workload across every model in this catalog, holding that workload's input/output token counts constant. The user's selected model remains the baseline; alternative rows show the estimated monthly delta and official price link.

## Catalog rates

| Provider / API model ID | Input | Output | Cached input / notes |
| --- | ---: | ---: | --- |
| OpenAI `gpt-6.3-astra` | $8.00 | $40.00 | Read $0.40; 30-minute write $10.00 |
| OpenAI `gpt-6.2-sol` | $2.00 | $10.00 | Read $0.10; 30-minute write $2.50 |
| OpenAI `gpt-6.1-terra` | $1.00 | $5.00 | Read $0.05; 30-minute write $1.25 |
| OpenAI `gpt-6-luna` | $0.10 | $0.50 | Read $0.01; 30-minute write $0.125 |
| Anthropic `claude-opus-5-5` | $4.00 | $20.00 | Cache read $0.20; batch 50% |
| Anthropic `claude-sonnet-5-5` | $2.00 | $10.00 | Cache read $0.10; batch 50% |
| Anthropic `claude-haiku-5-5` | $0.10 | $0.50 | First input tier (up to 100k); cache reads priced at 10% of base input; batch 50% |
| Google `gemini-4-carbon` | $4.00 | $20.00 | Cached input $0.20; implicit caching; batch 50% |
| Google `gemini-4-neon` | $3.00 | $15.00 | Cached input $0.15; implicit caching; batch 50% |
| Google `gemini-4-hydrogen` | $1.50 | $7.50 | Cached input $0.075; implicit caching; batch 50% |
| Mistral `mistral-large-4` | $0.70 | $2.10 | Cached input $0.07; batch 50% |
| Mistral `mistral-small-2603` | $0.15 | $0.60 | Batch 50% |
| Mistral `ministral-3b-2512` | $0.10 | $0.10 | Batch 50% |
| DeepSeek `deepseek-v4-pro` | $0.99 blended | $2.97 blended | Cache hit $0.033 blended |
| DeepSeek `deepseek-v4.1-flash` | $0.225 blended | $0.90 blended | Cache hit $0.0045 blended |
| Groq `openai/gpt-oss-120b` | $0.33 | $0.71 | No public batch discount applied |
| Groq `openai/gpt-oss-20b` | $0.17 | $0.36 | No public batch discount applied |

## First-party sources

- [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) and [OpenAI Batch API](https://developers.openai.com/api/docs/guides/batch)
- [Anthropic API pricing](https://platform.claude.com/docs/en/about-claude/pricing) and [Message Batches](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Mistral API pricing](https://docs.mistral.ai/inference/pricing) and [Mistral FAQ / batch](https://docs.mistral.ai/resources/faq)
- [DeepSeek API pricing](https://api-docs.deepseek.com/quick_start/pricing/)
- [Groq supported models and pricing](https://console.groq.com/docs/models)

## Model positioning and evidence limits

The user-selected quality control is a preference, not a claim that models are interchangeable. Provider descriptions are used only as starting points for model positioning. For example, OpenAI calls Astra its flagship for hardest work, Sol its everyday balance, and Luna cost-sensitive; Gemini describes Carbon for complex reasoning and Hydrogen for everyday coding/agents; Anthropic positions Opus for complex judgment, Sonnet for everyday work, and Haiku for high-volume tasks. These provider-written descriptions are not independent evidence that a model will meet a particular workload's quality bar.

Use a workload-specific evaluation before routing production traffic. Official benchmark results are task-specific and often provider-run. Relevant examples include [OpenAI's model selection guidance](https://developers.openai.com/api/docs/models), [OpenAI's GPT-6.3 Astra announcement](https://openai.com/index/introducing-gpt-6-3-astra/), [Anthropic's Sonnet 5.5 announcement](https://www.anthropic.com/claude-sonnet-5-5), and [Mistral Large 4 announcement](https://mistral.ai/news/mistral-large-4/). Do not turn a single benchmark into a universal quality ranking.

## Upcoming changes

Google documents a Gemini 4 caching price/TTL change beginning 2027-01-12. This catalog was checked before that date; re-check the pricing page if the estimate date is on or after the change.
