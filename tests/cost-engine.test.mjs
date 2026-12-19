import test from "node:test";
import assert from "node:assert/strict";
import { estimateMonthlyCost } from "../src/lib/cost-engine.ts";

function line(overrides = {}) {
  return {
    id: "test-line",
    provider: "OpenAI",
    model: "GPT-6.2 Sol",
    requestsPerMonth: 1000,
    inputTokens: 1000,
    outputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixPercent: 0,
    batchEligiblePercent: 0,
    ...overrides,
  };
}

test("calculates monthly input and output token costs", () => {
  const result = estimateMonthlyCost([line()]);
  assert.equal(result.monthlyBaseTotal, 7);
  assert.equal(result.monthlyAfterBatchTotal, 7);
  assert.equal(result.annualBaseTotal, 84);
});

test("applies batch discount only to eligible traffic", () => {
  const result = estimateMonthlyCost([line({ batchEligiblePercent: 50 })]);
  assert.equal(result.monthlyBaseTotal, 7);
  assert.equal(result.monthlyBatchSavings, 1.75);
  assert.equal(result.monthlyAfterBatchTotal, 5.25);
});

test("uses the selected equal blend of DeepSeek peak and off-peak rates", () => {
  const result = estimateMonthlyCost([line({
    provider: "DeepSeek",
    model: "DeepSeek V4.1 Flash",
    requestsPerMonth: 1,
    inputTokens: 1_000_000,
    outputTokens: 1_000_000,
  })]);
  assert.equal(result.monthlyBaseTotal, 1.125);
});

test("does not invent batch savings for Groq models", () => {
  const result = estimateMonthlyCost([line({
    provider: "Groq",
    model: "GPT-OSS 20B",
    requestsPerMonth: 1,
    inputTokens: 1_000_000,
    outputTokens: 1_000_000,
    batchEligiblePercent: 100,
  })]);
  assert.equal(result.monthlyBaseTotal, 0.53);
  assert.equal(result.monthlyBatchSavings, 0);
});

test("compares every catalog model independently for a workload", () => {
  const result = estimateMonthlyCost([line()]);
  const comparisons = result.lines[0].comparisons;
  assert.equal(comparisons.length, 17);
  assert.equal(comparisons.filter((candidate) => candidate.isCurrent).length, 1);
  assert.equal(comparisons.find((candidate) => candidate.isCurrent).monthlyAfterBatchCost, result.lines[0].monthlyAfterBatchCost);
  assert.ok(comparisons.every((candidate, index) => index === 0 || candidate.monthlyAfterBatchCost >= comparisons[index - 1].monthlyAfterBatchCost));
  assert.equal(comparisons.filter((candidate) => candidate.isLowestCostFit).length, 1);
  assert.equal(comparisons.find((candidate) => candidate.isLowestCostFit).qualityTier, "balanced");
  assert.equal(comparisons.filter((candidate) => candidate.isTopThreeQualityFit).length, 3);
  assert.equal(result.optimizedMonthlyTotal, result.lines[0].recommendedMonthlyAfterBatchCost);
  assert.equal(result.estimatedMonthlySavings, result.monthlyBaseTotal - result.optimizedMonthlyTotal);
  assert.equal(result.savingsByLever.caching, null);
});

test("ranks multi-workload lines separately using each line's quality preference", () => {
  const result = estimateMonthlyCost([
    line({ qualityRequirement: "frontier", taskType: "agentic" }),
    line({ id: "second", provider: "Anthropic", model: "Claude Sonnet 5.5", requestsPerMonth: 500, batchEligiblePercent: 100, qualityRequirement: "cheapest", taskType: "classification" }),
  ]);
  assert.equal(result.lines.length, 2);
  assert.equal(result.lines[0].comparisons.length, 17);
  assert.equal(result.lines[1].comparisons.length, 17);
  assert.equal(result.lines[0].comparisons.find((candidate) => candidate.isLowestCostFit).qualityTier, "frontier");
  assert.equal(result.lines[1].comparisons.find((candidate) => candidate.isLowestCostFit).qualityTier, "economy");
  assert.equal(result.lines[0].comparisons.filter((candidate) => candidate.meetsQualityPreference).every((candidate) => candidate.qualityTier === "frontier"), true);
  assert.ok(result.lines.every((workload) => workload.comparisons.every((candidate) => Number.isFinite(candidate.differenceFromCurrent))));
});

test("rejects a model without a public price in the catalog", () => {
  assert.throws(() => estimateMonthlyCost([line({ model: "Not in catalog" })]), /No dated public price found/);
});
