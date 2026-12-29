export const providers = ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"] as const;

export type Provider = (typeof providers)[number];
export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

export type WorkloadLine = {
  id: string;
  provider: Provider;
  model: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: number;
  cacheRequestsPerWrite: number;
  batchEligiblePercent: number;
  routingEligiblePercent: number;
};

export type WorkloadFormState = {
  version: 1;
  lines: WorkloadLine[];
};

export const workloadStorageKey = "meterwise:workload:v1";
export const maxWorkloads = 20;

export const modelOptions: Record<Provider, string[]> = {
  OpenAI: ["GPT-6.3 Astra", "GPT-6.2 Sol", "GPT-6.1 Terra", "GPT-6 Luna"],
  Anthropic: ["Claude Fable 5.2", "Claude Opus 5.6", "Claude Sonnet 5.6", "Claude Opus 5.5", "Claude Sonnet 5.5", "Claude Haiku 5.5"],
  Google: ["Gemini 4 Carbon", "Gemini 4 Neon", "Gemini 4 Hydrogen"],
  Mistral: ["Mistral Large 4", "Mistral Small 4", "Mistral 5 Nano"],
  DeepSeek: ["DeepSeek V4 Pro", "DeepSeek V4.1 Flash"],
  Groq: ["GPT-OSS 120B", "GPT-OSS 20B"],
};

export const taskOptions: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat" },
  { value: "classification", label: "Classification / extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / multi-step" },
];

export const qualityOptions: { value: QualityRequirement; label: string }[] = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good-enough", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
];

export function createWorkloadLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    provider: "OpenAI",
    model: modelOptions.OpenAI[0],
    requestsPerMonth: 10000,
    inputTokens: 1000,
    outputTokens: 300,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixPercent: 0,
    cacheRequestsPerWrite: 10,
    batchEligiblePercent: 0,
    routingEligiblePercent: 0,
  };
}

export function isWorkloadFormState(value: unknown): value is WorkloadFormState {
  if (typeof value !== "object" || value === null || !("version" in value) || !("lines" in value)) return false;
  const candidate = value as { version?: unknown; lines?: unknown };
  if (candidate.version !== 1 || !Array.isArray(candidate.lines)) return false;
  if (candidate.lines.length > maxWorkloads) return false;
  return candidate.lines.every((line: unknown) => {
    if (typeof line !== "object" || line === null) return false;
    const item = line as Record<string, unknown>;
    return (
      typeof item.id === "string" && item.id.length > 0 && item.id.length <= 100 &&
      providers.includes(item.provider as Provider) &&
      typeof item.model === "string" &&
      modelOptions[item.provider as Provider]?.includes(item.model) === true &&
      ["requestsPerMonth", "inputTokens", "outputTokens", "repeatedPrefixPercent", "batchEligiblePercent"].every(
        (field) => typeof item[field] === "number" && Number.isFinite(item[field]) && item[field] >= 0,
      ) &&
      (item.cacheRequestsPerWrite === undefined || (typeof item.cacheRequestsPerWrite === "number" && Number.isSafeInteger(item.cacheRequestsPerWrite) && item.cacheRequestsPerWrite >= 1)) &&
      (item.routingEligiblePercent === undefined || (typeof item.routingEligiblePercent === "number" && Number.isInteger(item.routingEligiblePercent) && item.routingEligiblePercent >= 0)) &&
      taskOptions.some((task) => task.value === item.taskType) &&
      qualityOptions.some((quality) => quality.value === item.qualityRequirement) &&
      (item.repeatedPrefixPercent as number) <= 100 &&
      (item.batchEligiblePercent as number) <= 100 &&
      (item.routingEligiblePercent as number | undefined ?? 0) <= 100 &&
      (item.cacheRequestsPerWrite as number | undefined ?? 10) >= 1 &&
      (item.batchEligiblePercent as number) + (item.routingEligiblePercent as number | undefined ?? 0) <= 100
    );
  });
}

/** Strip unknown fields before persisting a visitor-supplied workload report. */
export function normalizeWorkloadLine(line: WorkloadLine): WorkloadLine {
  return {
    id: line.id,
    provider: line.provider,
    model: line.model,
    requestsPerMonth: line.requestsPerMonth,
    inputTokens: line.inputTokens,
    outputTokens: line.outputTokens,
    taskType: line.taskType,
    qualityRequirement: line.qualityRequirement,
    repeatedPrefixPercent: line.repeatedPrefixPercent,
    cacheRequestsPerWrite: line.cacheRequestsPerWrite ?? 10,
    batchEligiblePercent: line.batchEligiblePercent,
    routingEligiblePercent: line.routingEligiblePercent ?? 0,
  };
}

export function validateWorkloads(lines: WorkloadLine[]): string[] {
  const errors: string[] = [];
  if (lines.length === 0) errors.push("Add at least one workload to continue.");
  if (lines.length > maxWorkloads) errors.push(`Keep your workload list to ${maxWorkloads} lines or fewer.`);

  lines.forEach((line, index) => {
    const name = `Workload ${index + 1}`;
    if (!Number.isSafeInteger(line.requestsPerMonth) || line.requestsPerMonth < 1 || line.requestsPerMonth > 100_000_000) {
      errors.push(`${name}: requests per month must be between 1 and 100,000,000.`);
    }
    if (!Number.isSafeInteger(line.inputTokens) || line.inputTokens < 1 || line.inputTokens > 1_000_000) {
      errors.push(`${name}: input tokens must be between 1 and 1,000,000 per request.`);
    }
    if (!Number.isSafeInteger(line.outputTokens) || line.outputTokens < 1 || line.outputTokens > 1_000_000) {
      errors.push(`${name}: output tokens must be between 1 and 1,000,000 per request.`);
    }
    if (!Number.isInteger(line.repeatedPrefixPercent) || line.repeatedPrefixPercent < 0 || line.repeatedPrefixPercent > 100) {
      errors.push(`${name}: repeated prefix must be a whole percentage from 0 to 100.`);
    }
    if (!Number.isSafeInteger(line.cacheRequestsPerWrite) || line.cacheRequestsPerWrite < 1 || line.cacheRequestsPerWrite > 1_000_000) {
      errors.push(`${name}: requests per cache write must be a whole number from 1 to 1,000,000.`);
    }
    if (!Number.isInteger(line.batchEligiblePercent) || line.batchEligiblePercent < 0 || line.batchEligiblePercent > 100) {
      errors.push(`${name}: batch-eligible traffic must be a whole percentage from 0 to 100.`);
    }
    if (!Number.isInteger(line.routingEligiblePercent) || line.routingEligiblePercent < 0 || line.routingEligiblePercent > 100) {
      errors.push(`${name}: routing-eligible traffic must be a whole percentage from 0 to 100.`);
    }
    if (line.batchEligiblePercent + line.routingEligiblePercent > 100) {
      errors.push(`${name}: batch and routing shares cannot add up to more than 100%.`);
    }
  });

  return errors;
}
