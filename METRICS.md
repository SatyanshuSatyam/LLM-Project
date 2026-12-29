# Product metrics

## North Star metric

The proposed North Star is **verified monthly savings opportunities identified per completed workload analysis**. A useful tool should help someone make a better cost decision, not merely attract page views. “Verified” would mean the user has checked the inputs and confirmed that a proposed model or provider discount works on a representative evaluation set. The current app cannot observe production savings, so it must not report this as an achieved impact metric. At launch, we can only count user-confirmed estimates and ask users later whether an implemented change produced savings.

## Input metrics

1. **Calculator completion rate:** visitors who reach a valid estimate divided by visitors who start workload entry. This indicates whether the form is understandable.
2. **Review-and-confirm rate:** AI drafts whose inferred values are reviewed and confirmed divided by AI draft attempts. This tests whether AI intake helps rather than creating correction work.
3. **Recommendation evaluation rate:** users who export or mark a candidate for a real quality test divided by users who see a model comparison. This measures movement from price curiosity toward responsible action.

## What to measure first

Before analytics is added, establish privacy and consent rules. Then measure aggregate events without storing workload descriptions, prompts, company names, or email in analytics. Start with calculator starts, successful estimates, AI failures, validation errors, and explicit user confirmation. Keep event retention limited and explain it in the privacy notice. Since teams may review bills only a few times each year, monthly returning users and daily active users are poor success measures.

## Direction-changing signal

After 20 qualified conversations or pilot attempts, if fewer than 3 users say they would validate a recommendation against their own workload—or if users consistently reject sharing even non-sensitive workload counts—revisit the product. It may need a local-only calculator, CSV import, or a narrower bill-analysis workflow. This is a proposed learning threshold, not observed customer evidence.
