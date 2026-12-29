# Pricing sources

All values below are USD per million tokens for paid API usage. Prices and model availability were rechecked against official pages on 2026-12-29. This is a point-in-time estimate, not a quote. Check each source again before presenting a real budget.

## Catalog and calculation choices

- Model identifiers and displayed names are in [`src/lib/pricing.ts`](./src/lib/pricing.ts). The calculator uses provider list prices, not consumer subscriptions.
- DeepSeek's standard is an estimated equal blend of published peak and off-peak rates: `(peak + off-peak) / 2`. This is user-selected and is not a measured account traffic mix. Both input cache-miss and output rates use the blend. Cache-hit input uses the blended hit rate.
- Eligible batch traffic is costed at the provider's published discounted token rates where a public 50% discount is documented (OpenAI, Anthropic, Gemini API, Mistral). The workload asks whether requests can wait up to 24 hours. No batch discount is inferred for DeepSeek or Groq.
- Calculations use per-request input/output tokens times monthly request count. For providers with input-length price tiers (Anthropic Haiku), this MVP assumes prompts fall within the first listed input tier. Long-context requests can cost more.
- Cache estimates use the user's requests-per-cache-write input, repeated-prefix share, and sourced miss/write/read rates. They assume every eligible repeat hits and stays cached; actual cache hit rates and expiration can make savings lower. Gemini 4 pricing leaves the last 2,050 prompt tokens at the standard input rate for every request. Cache is applied only to requests outside the user-declared batch and routing cohorts.
- Routing estimates use the user's simple-request share and the least-expensive lower-priced economy model for the same token mix. This is a scenario, not quality evidence; evaluate the model on representative tasks first.
- The assignment's 20% Meterline committed-capacity offer is shown as a hypothetical reduction applied last to remaining estimated cost. It is not a published provider rate.
- Anthropic's current model lineup includes Fable 5.2, Opus 5.6, Sonnet 5.6, and Haiku 5.5. Older Opus 5.5 and Sonnet 5.5 remain in the calculator to preserve existing workload selections and compare still-listed API models. Provider catalogs may include additional models or contract-only rates.
- The results page compares each workload across every model in this catalog, holding that workload's input/output token counts constant. The user's selected model remains the baseline; alternative rows show the estimated monthly delta and official price link.

## Catalog rates

| Provider / API model ID | Input | Output | Cached input / notes |
| --- | ---: | ---: | --- |
| OpenAI `gpt-6.3-astra` | $8.00 | $40.00 | Read $0.40; 30-minute write $10.00 |
| OpenAI `gpt-6.2-sol` | $2.00 | $10.00 | Read $0.10; 30-minute write $2.50 |
| OpenAI `gpt-6.1-terra` | $1.00 | $5.00 | Read $0.05; 30-minute write $1.25 |
| OpenAI `gpt-6-luna` | $0.10 | $0.50 | Read $0.01; 30-minute write $0.125 |
| Anthropic `claude-opus-5-5` | $4.00 | $20.00 | 5m write $5.00; read $0.20; batch 50% |
| Anthropic `claude-fable-5-2` | $8.00 | $40.00 | 5m write $10.00; read $0.20; batch 50% |
| Anthropic `claude-opus-5-6` | $4.00 | $20.00 | 5m write $5.00; read $0.20; batch 50% |
| Anthropic `claude-sonnet-5-6` | $2.00 | $10.00 | 5m write $2.50; read $0.10; batch 50% |
| Anthropic `claude-sonnet-5-5` | $2.00 | $10.00 | 5m write $2.50; read $0.10; batch 50% |
| Anthropic `claude-haiku-5-5` | $0.10 | $0.50 | First input tier (up to 100k); 5m write $0.125; read $0.01; batch 50% |
| Google `gemini-4-carbon` | $4.00 | $20.00 | Implicit cache read $0.20; first miss at input rate; batch 50% |
| Google `gemini-4-neon` | $3.00 | $15.00 | Implicit cache read $0.15; first miss at input rate; batch 50% |
| Google `gemini-4-hydrogen` | $1.50 | $7.50 | Implicit cache read $0.075; first miss at input rate; batch 50% |
| Mistral `mistral-large-4` | $0.70 | $2.10 | Cached input $0.07; first miss at input rate; batch 50% |
| Mistral `mistral-small-2603` | $0.15 | $0.60 | Cached input $0.015; first miss at input rate; batch 50% |
| Mistral `mistral-5-nano` (public preview) | $0.105 | $0.30 | Cached input $0.0125; first miss at input rate; batch 50% |
| DeepSeek `deepseek-v4-pro` | $0.99 blended | $2.97 blended | Cache miss $0.99 blended; hit $0.033 blended |
| DeepSeek `deepseek-flash` (V4.1 Flash) | $0.225 blended | $0.90 blended | Cache miss $0.225 blended; hit $0.0045 blended |
| Groq `openai/gpt-oss-120b` | $0.33 | $0.71 | Cached input $0.17; no extra write charge; no batch discount |
| Groq `openai/gpt-oss-20b` | $0.17 | $0.36 | Cached input $0.09; no extra write charge; no batch discount |

## First-party sources

- [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) and [OpenAI Batch API](https://developers.openai.com/api/docs/guides/batch)
- [Anthropic API pricing](https://platform.claude.com/docs/en/about-claude/pricing) and [Message Batches](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Mistral API pricing](https://docs.mistral.ai/inference/pricing) and [Mistral FAQ / batch](https://docs.mistral.ai/resources/faq)
- [Mistral 5 Nano public-preview release and pricing](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview)
- [DeepSeek API pricing](https://api-docs.deepseek.com/quick_start/pricing/)
- [Groq supported models and pricing](https://console.groq.com/docs/models)
- Cache behavior: [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [Gemini pricing/caching](https://ai.google.dev/gemini-api/docs/pricing), [Mistral prompt caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching), and [Groq prompt caching](https://console.groq.com/docs/prompt-caching).

## Model positioning and evidence limits

The user-selected quality control is a preference, not a claim that models are interchangeable. Provider descriptions are used only as starting points for model positioning. For example, OpenAI calls Astra its flagship for hardest work, Sol its everyday balance, and Luna cost-sensitive; Gemini describes Carbon for complex reasoning and Hydrogen for everyday coding/agents; Anthropic positions Fable 5.2 for demanding reasoning, Opus 5.6 for long-running agentic coding, Sonnet 5.6 for speed/intelligence balance, and Haiku 5.5 for high-volume tasks. These provider-written descriptions are not independent evidence that a model will meet a particular workload's quality bar.

Use a workload-specific evaluation before routing production traffic. Official benchmark results are task-specific and often provider-run. Relevant examples include [OpenAI's model selection guidance](https://developers.openai.com/api/docs/models), [OpenAI's GPT-6.3 Astra announcement](https://openai.com/index/introducing-gpt-6-3-astra/), [Anthropic's Sonnet 5.5 announcement](https://www.anthropic.com/claude-sonnet-5-5), and [Mistral Large 4 announcement](https://mistral.ai/news/mistral-large-4/). Do not turn a single benchmark into a universal quality ranking.

## Upcoming changes

Google's official docs announce Gemini 4 cache-write pricing and TTL changes beginning 2027-01-12. Recheck the calculator's cache assumptions on that date. This catalog was checked on 2026-12-29.
