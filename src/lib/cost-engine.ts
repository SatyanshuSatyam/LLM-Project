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
  recommendedModelName: string;
  recommendedProvider: string;
  recommendedMonthlyBaseCost: number;
  recommendedMonthlyAfterBatchCost: number;
  estimatedModelChange: number;
  recommendedBatchSavings: number;
};

export type ModelComparison = {
  modelId: string;
  modelName: string;
  provider: string;
  positioning: string;
  qualityTier: string;
  meetsQualityPreference: boolean;
  isLowestCostFit: boolean;
  isTopThreeQualityFit: boolean;
  pricingSource: string;
  isCurrent: boolean;
  monthlyAfterBatchCost: number;
  differenceFromCurrent: number;
  monthlyBaseCost: number;
  monthlyBatchSavings: number;
};

export type LeverEstimate = {
  modelChange: number;
  batch: number;
  caching: null;
  routing: null;
  committedCapacity: null;
};

export type CostEstimate = {
  lines: WorkloadCost[];
  monthlyBaseTotal: number;
  monthlyAfterBatchTotal: number;
  monthlyBatchSavings: number;
  optimizedMonthlyTotal: number;
  estimatedMonthlySavings: number;
  estimatedAnnualSavings: number;
  estimatedMonthlyCostIncrease: number;
  savingsByLever: LeverEstimate;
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
        isTopThreeQualityFit: false as boolean,
        pricingSource: candidate.pricingSource,
        isCurrent: candidate.id === model.id,
        monthlyAfterBatchCost: candidateMonthlyAfterBatchCost,
        differenceFromCurrent: roundCost(candidateMonthlyAfterBatchCost - monthlyAfterBatchCost),
        monthlyBaseCost: roundCost(candidateBase),
        monthlyBatchSavings: roundCost(candidateSavings),
      } satisfies ModelComparison;
    }).sort((a, b) => a.monthlyAfterBatchCost - b.monthlyAfterBatchCost);
    const bestFit = comparisons.find((candidate) => candidate.meetsQualityPreference);
    if (!bestFit) throw new Error(`No catalog model currently meets the ${line.qualityRequirement} quality preference.`);
    bestFit.isLowestCostFit = true;
    comparisons.filter((candidate) => candidate.meetsQualityPreference).slice(0, 3)
      .forEach((candidate) => { candidate.isTopThreeQualityFit = true; });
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
      recommendedModelName: bestFit.modelName,
      recommendedProvider: bestFit.provider,
      recommendedMonthlyBaseCost: bestFit.monthlyBaseCost,
      recommendedMonthlyAfterBatchCost: bestFit.monthlyAfterBatchCost,
      estimatedModelChange: roundCost(monthlyBaseCost - bestFit.monthlyBaseCost),
      recommendedBatchSavings: bestFit.monthlyBatchSavings,
    };
  });

  const monthlyBaseTotal = sum(lineCosts.map((cost) => cost.monthlyBaseCost));
  const monthlyAfterBatchTotal = sum(lineCosts.map((cost) => cost.monthlyAfterBatchCost));
  const monthlyBatchSavings = sum(lineCosts.map((cost) => cost.monthlyBatchSavings));
  const recommendedBatchSavings = sum(lineCosts.map((cost) => cost.recommendedBatchSavings));
  const optimizedMonthlyTotal = sum(lineCosts.map((cost) => cost.recommendedMonthlyAfterBatchCost));
  const estimatedModelChange = sum(lineCosts.map((cost) => cost.estimatedModelChange));
  const estimatedMonthlySavings = roundCost(monthlyBaseTotal - optimizedMonthlyTotal);
  return {
    lines: lineCosts,
    monthlyBaseTotal,
    monthlyAfterBatchTotal,
    monthlyBatchSavings,
    optimizedMonthlyTotal,
    estimatedMonthlySavings,
    estimatedAnnualSavings: roundCost(estimatedMonthlySavings * 12),
    estimatedMonthlyCostIncrease: roundCost(Math.max(0, -estimatedMonthlySavings)),
    savingsByLever: {
      modelChange: estimatedModelChange,
      batch: recommendedBatchSavings,
      caching: null,
      routing: null,
      committedCapacity: null,
    },
    annualBaseTotal: roundCost(monthlyBaseTotal * 12),
    annualAfterBatchTotal: roundCost(monthlyAfterBatchTotal * 12),
    notes: [
      "Estimate uses published API token list prices checked 2026-12-19; provider prices can change.",
      "DeepSeek rates use an estimated 50/50 average of published peak and off-peak prices.",
      "The optimized estimate selects the lowest-cost catalog model that meets the chosen starting quality tier, then applies only its supported batch discount to eligible traffic.",
      "The model-change amount compares current-model list price with the selected fit model's list price; it can be negative if meeting the quality preference costs more.",
      "Caching is not estimated: repeated-prefix share does not tell us cache hits, write frequency, or cache lifetime.",
      "Request routing is not estimated: the form does not record how many requests are easy enough to route to a smaller model.",
      "Meterline committed-capacity savings are not estimated in this version; the assignment's flat 20% is a hypothetical offer, not a provider price.",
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
