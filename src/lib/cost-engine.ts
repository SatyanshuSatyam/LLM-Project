import { findPricedModel, pricedModels, type PricedModel } from "./pricing.ts";
import { validateWorkloads, type WorkloadLine } from "./workload.ts";

const TOKENS_PER_MILLION = 1_000_000;
const METERLINE_COMMITTED_DISCOUNT = 0.2;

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
  recommendationReason: string;
  recommendedMonthlyBaseCost: number;
  recommendedMonthlyAfterBatchCost: number;
  estimatedModelChange: number;
  recommendedBatchSavings: number;
  recommendedCacheSavings: number | null;
  recommendedRoutingSavings: number;
  routeModelName: string | null;
  committedCapacitySavings: number;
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
  caching: number | null;
  routing: number;
  committedCapacity: number;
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
 * Deterministic scenario estimate. Traffic shares are kept separate so batch,
 * routing, and cache savings cannot be claimed for the same request. The
 * committed-capacity discount is applied last to the remaining modeled cost.
 */
export function estimateMonthlyCost(lines: WorkloadLine[]): CostEstimate {
  const validationErrors = validateWorkloads(lines);
  if (validationErrors.length > 0) throw new Error(validationErrors.join(" "));

  const notes = [
    "Price catalog was checked against official provider pages on 2026-12-29; confirm rates before making a budget or migration decision.",
    "DeepSeek standard and cache-hit rates use an estimated equal blend of official peak and off-peak rates.",
    "Savings are calculated in this order: choose a quality-fit model; assign non-overlapping request shares to batch, routing, then caching; apply Meterline's hypothetical 20% committed-capacity offer to the remaining cost.",
    "Batch and routing shares cannot overlap. Cache savings are calculated only on the remaining non-batch, non-routed requests.",
    "Caching assumes the repeated prefix is eligible, identical, remains available, and gets a cache hit on every reuse between writes. Real hit rates can be lower; provider thresholds and terms differ. Gemini 4 requires at least 4,096 input tokens and reprocesses a trailing 2,050 tokens at standard rates on every request.",
    "Routing is a what-if scenario: the user-specified simple request share is priced on the lowest-cost economy catalog model. This does not prove that model meets the task's quality bar; test it on representative examples first.",
    "The 20% Meterline committed-capacity reduction is an assignment assumption, not an available provider price or a confirmed offer.",
  ];

  const lineCosts = lines.map((line) => {
    const currentModel = findPricedModel(line.provider, line.model);
    if (!currentModel) throw new Error(`No dated public price found for ${line.provider} / ${line.model}.`);

    const monthlyInputTokens = line.requestsPerMonth * line.inputTokens;
    const monthlyOutputTokens = line.requestsPerMonth * line.outputTokens;
    const currentBaseCost = totalCost(currentModel, monthlyInputTokens, monthlyOutputTokens);
    const currentBatchSavings = batchSavings(currentModel, currentBaseCost, line.batchEligiblePercent);
    const currentAfterBatchCost = currentBaseCost - currentBatchSavings;

    const comparisons = pricedModels.map((candidate) => {
      const candidateBase = totalCost(candidate, monthlyInputTokens, monthlyOutputTokens);
      const candidateBatch = batchSavings(candidate, candidateBase, line.batchEligiblePercent);
      const minimumTier = minimumTierFor(line.taskType, line.qualityRequirement);
      const tierRank = { economy: 0, balanced: 1, frontier: 2 } as const;
      const meetsQualityPreference = tierRank[candidate.qualityTier] >= tierRank[minimumTier];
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
        isCurrent: candidate.id === currentModel.id,
        monthlyAfterBatchCost: roundCost(candidateBase - candidateBatch),
        differenceFromCurrent: roundCost(candidateBase - candidateBatch - currentAfterBatchCost),
        monthlyBaseCost: roundCost(candidateBase),
        monthlyBatchSavings: roundCost(candidateBatch),
      } satisfies ModelComparison;
    }).sort((a, b) => a.monthlyAfterBatchCost - b.monthlyAfterBatchCost);

    const bestFitComparison = comparisons.find((candidate) => candidate.meetsQualityPreference);
    if (!bestFitComparison) throw new Error(`No catalog model currently meets the ${line.qualityRequirement} quality preference.`);
    bestFitComparison.isLowestCostFit = true;
    comparisons.filter((candidate) => candidate.meetsQualityPreference).slice(0, 3)
      .forEach((candidate) => { candidate.isTopThreeQualityFit = true; });

    const recommendedModel = pricedModels.find((candidate) => candidate.id === bestFitComparison.modelId)!;
    const recommendedBaseCost = totalCost(recommendedModel, monthlyInputTokens, monthlyOutputTokens);
    const modelChangeSavings = currentBaseCost - recommendedBaseCost;
    const recommendedBatch = batchSavings(recommendedModel, recommendedBaseCost, line.batchEligiblePercent);
    const routingModel = findRoutingModel(recommendedModel, line);
    const routingShare = routingModel ? line.routingEligiblePercent / 100 : 0;
    const routingRequests = line.requestsPerMonth * routingShare;
    const routingSavings = routingModel && routingModel.id !== recommendedModel.id
      ? roundCost(Math.max(0, totalCost(recommendedModel,
        line.inputTokens * routingRequests,
        line.outputTokens * routingRequests,
      ) - totalCost(routingModel,
        line.inputTokens * routingRequests,
        line.outputTokens * routingRequests,
      )))
      : 0;

    const remainingShare = 1 - line.batchEligiblePercent / 100 - routingShare;
    const cacheRequests = line.requestsPerMonth * remainingShare;
    const cacheSavings = estimateCacheSavings(recommendedModel, line, cacheRequests);
    if (cacheSavings === null) notes.push(`${line.provider} / ${line.model}: caching has no complete read/write price and reuse rule in the current verified catalog, so cache savings are not estimated for this workload.`);
    if (line.routingEligiblePercent > 0 && !routingModel) notes.push(`${line.provider} / ${line.model}: no lower-cost economy catalog candidate was found for the routing scenario.`);

    const afterOtherLevers = recommendedBaseCost - recommendedBatch - (cacheSavings ?? 0) - routingSavings;
    const committedCapacitySavings = afterOtherLevers * METERLINE_COMMITTED_DISCOUNT;
    const finalOptimizedCost = afterOtherLevers - committedCapacitySavings;

    return {
      lineId: line.id,
      modelName: currentModel.name,
      provider: currentModel.provider,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      pricingSource: currentModel.pricingSource,
      monthlyBaseCost: roundCost(currentBaseCost),
      monthlyAfterBatchCost: roundCost(currentAfterBatchCost),
      monthlyBatchSavings: roundCost(currentBatchSavings),
      comparisons,
      recommendedModelName: recommendedModel.name,
      recommendedProvider: recommendedModel.provider,
      recommendationReason: `${recommendedModel.qualityTier} is the lowest catalog tier allowed for ${line.taskType} with your ${line.qualityRequirement.replace("-", " ")} preference. Validate the candidate on representative examples before switching.`,
      recommendedMonthlyBaseCost: roundCost(recommendedBaseCost),
      recommendedMonthlyAfterBatchCost: roundCost(finalOptimizedCost),
      estimatedModelChange: roundCost(modelChangeSavings),
      recommendedBatchSavings: roundCost(recommendedBatch),
      recommendedCacheSavings: cacheSavings === null ? null : roundCost(cacheSavings),
      recommendedRoutingSavings: roundCost(routingSavings),
      routeModelName: routingModel?.name ?? null,
      committedCapacitySavings: roundCost(committedCapacitySavings),
    };
  });

  const monthlyBaseTotal = sum(lineCosts.map((cost) => cost.monthlyBaseCost));
  const monthlyAfterBatchTotal = sum(lineCosts.map((cost) => cost.monthlyAfterBatchCost));
  const monthlyBatchSavings = sum(lineCosts.map((cost) => cost.monthlyBatchSavings));
  const optimizedMonthlyTotal = sum(lineCosts.map((cost) => cost.recommendedMonthlyAfterBatchCost));
  const estimatedMonthlySavings = roundCost(monthlyBaseTotal - optimizedMonthlyTotal);
  const cacheAmounts = lineCosts.map((cost) => cost.recommendedCacheSavings);
  const knownCacheAmounts = cacheAmounts.filter((amount): amount is number => amount !== null);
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
      modelChange: sum(lineCosts.map((cost) => cost.estimatedModelChange)),
      batch: sum(lineCosts.map((cost) => cost.recommendedBatchSavings)),
      caching: knownCacheAmounts.length === 0 ? null : sum(knownCacheAmounts),
      routing: sum(lineCosts.map((cost) => cost.recommendedRoutingSavings)),
      committedCapacity: sum(lineCosts.map((cost) => cost.committedCapacitySavings)),
    },
    annualBaseTotal: roundCost(monthlyBaseTotal * 12),
    annualAfterBatchTotal: roundCost(monthlyAfterBatchTotal * 12),
    notes,
  };
}

function minimumTierFor(taskType: WorkloadLine["taskType"], requirement: WorkloadLine["qualityRequirement"]): PricedModel["qualityTier"] {
  if (requirement === "frontier") return "frontier";
  if (requirement === "good-enough") return "balanced";
  // Keep a minimum balanced tier for work where weak output may cause code or
  // multi-step errors. This is conservative product policy, not a benchmark.
  if (taskType === "agentic" || taskType === "code") return "balanced";
  return "economy";
}

export function estimateCacheSavings(model: PricedModel, line: WorkloadLine, cacheRequests: number): number | null {
  if (cacheRequests <= 0 || line.repeatedPrefixPercent <= 0) return 0;
  if (model.cachedInputPerMillion === undefined || model.cacheWritePerMillion === undefined) return null;

  const prefixTokens = Math.floor(line.inputTokens * line.repeatedPrefixPercent / 100);
  if (prefixTokens < (model.cacheMinTokens ?? 1)) return 0;

  const writes = Math.ceil(cacheRequests / line.cacheRequestsPerWrite);
  const reads = Math.max(0, cacheRequests - writes);
  const cachedTokensPerRead = Math.max(0, prefixTokens - (model.cacheUncachedTailTokens ?? 0));
  const standardTokensPerRead = prefixTokens - cachedTokensPerRead;
  const normalCost = cacheRequests * prefixTokens / TOKENS_PER_MILLION * model.inputPerMillion;
  const cachedCost = (writes * prefixTokens / TOKENS_PER_MILLION * model.cacheWritePerMillion)
    + (reads / TOKENS_PER_MILLION * (cachedTokensPerRead * model.cachedInputPerMillion + standardTokensPerRead * model.inputPerMillion));
  return roundCost(normalCost - cachedCost);
}

function findRoutingModel(recommended: PricedModel, line: WorkloadLine): PricedModel | undefined {
  const recommendedUnitCost = totalCost(recommended, line.inputTokens, line.outputTokens);
  return pricedModels
    .filter((candidate) => candidate.qualityTier === "economy" && candidate.id !== recommended.id)
    .filter((candidate) => totalCost(candidate, line.inputTokens, line.outputTokens) < recommendedUnitCost)
    .sort((a, b) => totalCost(a, line.inputTokens, line.outputTokens) - totalCost(b, line.inputTokens, line.outputTokens))[0];
}

function totalCost(model: PricedModel, inputTokens: number, outputTokens: number): number {
  return inputTokens / TOKENS_PER_MILLION * model.inputPerMillion
    + outputTokens / TOKENS_PER_MILLION * model.outputPerMillion;
}

function batchSavings(model: PricedModel, baseCost: number, eligiblePercent: number): number {
  return baseCost * eligiblePercent / 100 * (model.batchDiscount ?? 0);
}

function roundCost(value: number): number {
  return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
}

function sum(values: number[]): number {
  return roundCost(values.reduce((total, value) => total + value, 0));
}
