# Go-to-market plan

**Status:** This is a pre-customer hypothesis, not a report of traction. The target and channel choices need to be tested in the required customer conversations.

## Target user and buying moment

The first target is a staff software engineer or platform lead at a 20–200-person B2B SaaS company that has shipped at least one LLM-backed feature and now sees meaningful API usage across more than one task. The likely moment is a monthly finance review, a sudden bill increase after launch, a model price change, or a reliability team asking whether a cheaper model can handle repetitive classification. They are technical enough to provide request and token estimates but do not have a dedicated AI FinOps team.

Likely search phrases include “LLM API cost calculator,” “OpenAI token cost by workload,” “Claude vs GPT API cost,” “prompt caching savings calculator,” and “LLM model routing cost.” The actual language should be collected from interviews and search data rather than assumed to be proven.

## First 100 users in 30 days (no paid ads)

Use one primary channel: founder/engineer-led educational posts and direct conversations in developer communities. Publish three short teardown posts showing how token volume, batch eligibility, and model fit change an estimate. Each post should link to a working calculator and a plain-language explanation of assumptions. Ask moderators before promoting in communities such as Hacker News, relevant Reddit communities (for example, r/LocalLLaMA where rules permit), Indie Hackers, and practical AI engineering Slack/Discord groups. Do not mass-post identical promotional messages.

For week one, recruit 10 qualified people through the builder's existing professional network and conduct interviews before pitching Meterline. In week two, share a public build note and invite feedback from relevant community threads. In weeks three and four, publish two anonymized case studies only if participants explicitly approve the facts and wording; otherwise share synthetic examples clearly labeled as illustrative. Send personal follow-ups to people who asked for the tool, not scraped or purchased lists. A working funnel target is 100 completed workload analyses from 500 relevant visits, but this is a planning assumption, not a forecast based on observed conversion.

## Meterline distribution choice

The primary distribution channel is useful, source-linked cost education distributed by engineers. It can reach a narrow technical audience without ad spend and demonstrates the product's transparency. Meterline can later offer a voluntary architecture or gateway consultation to companies with a validated, material opportunity. The free calculator should still deliver value without requiring an email or sales call.

## Week -1 measurements

Before inviting a wider audience, record a baseline: successful calculator completion rate, time to first estimate, validation-error rate, AI failure rate, and the share of users who say they would test a candidate model. Track aggregate events only after a privacy notice and consent approach are in place. Do not log raw descriptions, prompts, token volumes, email, or company name in analytics. Run the full flow on desktop and mobile, check keyboard/screen-reader basics, check cost sources, and confirm manual mode works without an AI key. A good week -1 outcome is no blocking defects in five observed task walkthroughs and at least three people able to explain the estimate's main assumptions; those are proposed go/no-go checks, not completed research.
