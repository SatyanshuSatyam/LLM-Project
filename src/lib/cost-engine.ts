import { findPricedModel, pricedModels } from "./pricing.ts";
import { validateWorkloads, type WorkloadLine } from "./workload.ts";

const TOKENS_PER_MILLION = 1_000_000;

export type WorkloadCost = {
  lineId: string;
  modelName: string;
  provider: string;
  taskType: WorkloadLine["taskType"];
  qualityRequirement: WorkloadLine["qualityRequirement"];
  pricingSource: string;
  monthlyBaseCost: number;
  monthlyAfterBatchCost: number;
  monthlyBatchSavings: number;
  comparisons: ModelComparison[];
};

export type ModelComparison = {
  modelId: string;
  modelName: string;
  provider: string;
  positioning: string;
  qualityTier: string;
  meetsQualityPreference: boolean;
  isLowestCostFit: boolean;
  pricingSource: string;
  isCurrent: boolean;
  monthlyAfterBatchCost: number;
  differenceFromCurrent: number;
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
  const validationErrors = validateWorkloads(lines);
  if (validationErrors.length > 0) throw new Error(validationErrors.join(" "));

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
    const comparisons = pricedModels.map((candidate) => {
      const candidateInput = monthlyInputTokens / TOKENS_PER_MILLION * candidate.inputPerMillion;
      const candidateOutput = monthlyOutputTokens / TOKENS_PER_MILLION * candidate.outputPerMillion;
      const candidateBase = candidateInput + candidateOutput;
      const candidateSavings = candidateBase * eligibleFraction * (candidate.batchDiscount ?? 0);
      const candidateMonthlyAfterBatchCost = roundCost(candidateBase - candidateSavings);
      const meetsQualityPreference = candidate.qualityTier === "frontier"
        || line.qualityRequirement === "cheapest"
        || (line.qualityRequirement === "good-enough" && candidate.qualityTier === "balanced");
      return {
        modelId: candidate.id,
        modelName: candidate.name,
        provider: candidate.provider,
        positioning: candidate.positioning,
        qualityTier: candidate.qualityTier,
        meetsQualityPreference,
        isLowestCostFit: false as boolean,
        pricingSource: candidate.pricingSource,
        isCurrent: candidate.id === model.id,
        monthlyAfterBatchCost: candidateMonthlyAfterBatchCost,
        differenceFromCurrent: roundCost(candidateMonthlyAfterBatchCost - monthlyAfterBatchCost),
      } satisfies ModelComparison;
    }).sort((a, b) => a.monthlyAfterBatchCost - b.monthlyAfterBatchCost);
    const bestFit = comparisons.find((candidate) => candidate.meetsQualityPreference);
    if (bestFit) bestFit.isLowestCostFit = true;
    return {
      lineId: line.id,
      modelName: model.name,
      provider: model.provider,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      pricingSource: model.pricingSource,
      monthlyBaseCost: roundCost(monthlyBaseCost),
      monthlyAfterBatchCost: roundCost(monthlyAfterBatchCost),
      monthlyBatchSavings: roundCost(monthlyBatchSavings),
      comparisons,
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
      "Estimate uses published API token list prices checked 2026-12-19; provider prices can change.",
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
