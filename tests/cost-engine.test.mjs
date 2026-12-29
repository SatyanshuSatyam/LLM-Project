import test from "node:test";
import assert from "node:assert/strict";
import { estimateCacheSavings, estimateMonthlyCost } from "../src/lib/cost-engine.ts";
import { findPricedModel } from "../src/lib/pricing.ts";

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
    cacheRequestsPerWrite: 10,
    batchEligiblePercent: 0,
    routingEligiblePercent: 0,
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

test("Gemini 4 cache savings leave the trailing 2,050 tokens at standard rates", () => {
  const model = findPricedModel("Google", "Gemini 4 Neon");
  const savings = estimateCacheSavings(model, line({ inputTokens: 8000, repeatedPrefixPercent: 100, cacheRequestsPerWrite: 10 }), 10);
  assert.equal(savings, 0.152618);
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
  assert.equal(result.savingsByLever.caching, 0);
});

test("keeps model, batch, routing, cache, and committed-capacity savings non-overlapping", () => {
  const result = estimateMonthlyCost([line({
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    requestsPerMonth: 100,
    inputTokens: 2000,
    outputTokens: 100,
    repeatedPrefixPercent: 50,
    cacheRequestsPerWrite: 10,
    batchEligiblePercent: 20,
    routingEligiblePercent: 30,
    qualityRequirement: "good-enough",
  })]);
  const savings = result.savingsByLever;
  const summedLevers = savings.modelChange + savings.batch + savings.caching + savings.routing + savings.committedCapacity;
  assert.ok(Math.abs(summedLevers - result.estimatedMonthlySavings) < 0.00001);
  assert.ok(savings.batch > 0);
  assert.ok(savings.caching > 0);
  assert.ok(savings.routing > 0);
  assert.ok(savings.committedCapacity > 0);
  assert.equal(result.lines[0].routeModelName, "Mistral 5 Nano");
});

test("rejects overlapping batch and routing request shares", () => {
  assert.throws(() => estimateMonthlyCost([line({ batchEligiblePercent: 60, routingEligiblePercent: 50 })]), /cannot add up to more than 100%/);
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

test("keeps code and agentic workloads above economy when cheapest is requested", () => {
  const result = estimateMonthlyCost([
    line({ id: "code", taskType: "code", qualityRequirement: "cheapest" }),
    line({ id: "classification", taskType: "classification", qualityRequirement: "cheapest" }),
  ]);
  assert.equal(result.lines[0].comparisons.find((candidate) => candidate.isLowestCostFit).qualityTier, "balanced");
  assert.equal(result.lines[1].comparisons.find((candidate) => candidate.isLowestCostFit).qualityTier, "economy");
  assert.match(result.lines[0].recommendationReason, /Validate the candidate/);
});

test("rejects a model without a public price in the catalog", () => {
  assert.throws(() => estimateMonthlyCost([line({ model: "Not in catalog" })]), /No dated public price found/);
});
