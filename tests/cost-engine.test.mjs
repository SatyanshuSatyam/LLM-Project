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

test("rejects a model without a public price in the catalog", () => {
  assert.throws(() => estimateMonthlyCost([line({ model: "Not in catalog" })]), /No dated public price found/);
});
