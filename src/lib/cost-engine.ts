import { findPricedModel } from "./pricing.ts";
import type { WorkloadLine } from "./workload.ts";

const TOKENS_PER_MILLION = 1_000_000;

export type WorkloadCost = {
  lineId: string;
  modelName: string;
  pricingSource: string;
  monthlyBaseCost: number;
  monthlyAfterBatchCost: number;
  monthlyBatchSavings: number;
};

export type CostEstimate = {
  lines: WorkloadCost[];
  monthlyBaseTotal: number;
  monthlyAfterBatchTotal: number;
  monthlyBatchSavings: number;
  annualBaseTotal: number;
  annualAfterBatchTotal: number;
  notes: string[];
};

/**
 * Deterministic token-price estimate. This deliberately does not count caching
 * until cache reuse/write assumptions are supplied. `batchEligiblePercent`
 * applies only to a provider/model with a published batch discount.
 */
export function estimateMonthlyCost(lines: WorkloadLine[]): CostEstimate {
  const lineCosts = lines.map((line) => {
    const model = findPricedModel(line.provider, line.model);
    if (!model) throw new Error(`No dated public price found for ${line.provider} / ${line.model}.`);

    const monthlyInputTokens = line.requestsPerMonth * line.inputTokens;
    const monthlyOutputTokens = line.requestsPerMonth * line.outputTokens;
    const inputCost = monthlyInputTokens / TOKENS_PER_MILLION * model.inputPerMillion;
    const outputCost = monthlyOutputTokens / TOKENS_PER_MILLION * model.outputPerMillion;
    const monthlyBaseCost = inputCost + outputCost;
    const eligibleFraction = line.batchEligiblePercent / 100;
    const discount = model.batchDiscount ?? 0;
    const monthlyBatchSavings = monthlyBaseCost * eligibleFraction * discount;
    const monthlyAfterBatchCost = monthlyBaseCost - monthlyBatchSavings;

    return {
      lineId: line.id,
      modelName: model.name,
      pricingSource: model.pricingSource,
      monthlyBaseCost: roundCost(monthlyBaseCost),
      monthlyAfterBatchCost: roundCost(monthlyAfterBatchCost),
      monthlyBatchSavings: roundCost(monthlyBatchSavings),
    };
  });

  const monthlyBaseTotal = sum(lineCosts.map((cost) => cost.monthlyBaseCost));
  const monthlyAfterBatchTotal = sum(lineCosts.map((cost) => cost.monthlyAfterBatchCost));
  const monthlyBatchSavings = sum(lineCosts.map((cost) => cost.monthlyBatchSavings));

  return {
    lines: lineCosts,
    monthlyBaseTotal,
    monthlyAfterBatchTotal,
    monthlyBatchSavings,
    annualBaseTotal: roundCost(monthlyBaseTotal * 12),
    annualAfterBatchTotal: roundCost(monthlyAfterBatchTotal * 12),
    notes: [
      "Estimate uses published API token list prices checked 2026-12-18; provider prices can change.",
      "DeepSeek rates use an estimated 50/50 average of published peak and off-peak prices.",
      "Batch savings apply only to the eligible share and only when this model has a published discount.",
      "Caching is not included yet because prefix reuse and cache-write frequency are not known.",
    ],
  };
}

function roundCost(value: number): number {
  // Preserve sub-cent amounts for small workloads; the UI formats dollars to cents.
  return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
}

function sum(values: number[]): number {
  return roundCost(values.reduce((total, value) => total + value, 0));
}
