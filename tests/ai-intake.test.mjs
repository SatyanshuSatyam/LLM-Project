import test from "node:test";
import assert from "node:assert/strict";
import { validateIntakeDraft } from "../src/lib/ai-intake.ts";

function workload(overrides = {}) {
  return {
    provider: "OpenAI",
    model: "GPT-6.2 Sol",
    requestsPerMonth: 40_000,
    inputTokens: 1_500,
    outputTokens: 250,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixPercent: 40,
    cacheRequestsPerWrite: 10,
    batchEligiblePercent: 0,
    routingEligiblePercent: 0,
    inferredFields: ["inputTokens", "repeatedPrefixPercent", "cacheRequestsPerWrite", "routingEligiblePercent"],
    explanation: "The user said 40k chats and a shared prompt but gave no exact prompt size.",
    ...overrides,
  };
}

test("accepts valid multi-workload intake and keeps inferred fields visible", () => {
  const result = validateIntakeDraft({ workloads: [workload(), workload({
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    taskType: "classification",
    qualityRequirement: "cheapest",
  })] });

  assert.equal(result.error, undefined);
  assert.equal(result.draft.workloads.length, 2);
  assert.deepEqual(result.draft.workloads[0].inferredFields, ["inputTokens", "repeatedPrefixPercent", "cacheRequestsPerWrite", "routingEligiblePercent"]);
});

test("rejects model names that do not belong to the selected provider", () => {
  const result = validateIntakeDraft({ workloads: [workload({ model: "Claude Haiku 5.5" })] });
  assert.match(result.error, /not in the verified catalog/);
});

test("rejects values outside the form's safe numeric limits", () => {
  const result = validateIntakeDraft({ workloads: [workload({ requestsPerMonth: 900_000_000 })] });
  assert.match(result.error, /outside the allowed input limits/);
});

test("rejects AI estimates that assign more than all traffic to batch and routing", () => {
  const result = validateIntakeDraft({ workloads: [workload({ batchEligiblePercent: 70, routingEligiblePercent: 40 })] });
  assert.match(result.error, /outside the allowed input limits/);
});

test("rejects empty drafts and unsupported inferred-field labels", () => {
  assert.match(validateIntakeDraft({ workloads: [] }).error, /between 1 and 20/);
  assert.match(validateIntakeDraft({ workloads: [workload({ inferredFields: ["monthlyCost"] })] }).error, /inferred fields/);
});
