import type { Provider } from "./workload.ts";

export type PricedModel = {
  id: string;
  name: string;
  provider: Provider;
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputPerMillion?: number;
  cacheWritePerMillion?: number;
  cacheMinTokens?: number;
  /** Gemini 4 bills this tail at regular input price on every cached request. */
  cacheUncachedTailTokens?: number;
  batchDiscount?: number;
  /** Provider documentation URLs used to verify these published API rates. */
  pricingSource: string;
  /** Short, source-based positioning; not a universal quality guarantee. */
  positioning: string;
  /** Product-policy tier from MODEL_TIERS.md; not a benchmark score. */
  qualityTier: "frontier" | "balanced" | "economy";
};

const sources = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing/",
  groq: "https://console.groq.com/docs/models",
} as const;

/** USD per million tokens. Official catalog values checked 2026-12-29; recheck before a real budget decision. */
export const pricedModels: PricedModel[] = [
  { id: "gpt-6.3-astra", name: "GPT-6.3 Astra", provider: "OpenAI", inputPerMillion: 8, outputPerMillion: 40, cachedInputPerMillion: 0.4, cacheWritePerMillion: 10, cacheMinTokens: 1024, batchDiscount: 0.5, pricingSource: sources.openai, positioning: "Flagship for the hardest reasoning and coding work.", qualityTier: "frontier" },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", provider: "OpenAI", inputPerMillion: 2, outputPerMillion: 10, cachedInputPerMillion: 0.1, cacheWritePerMillion: 2.5, cacheMinTokens: 1024, batchDiscount: 0.5, pricingSource: sources.openai, positioning: "Balanced everyday model for coding and agents.", qualityTier: "balanced" },
  { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", provider: "OpenAI", inputPerMillion: 1, outputPerMillion: 5, cachedInputPerMillion: 0.05, cacheWritePerMillion: 1.25, cacheMinTokens: 1024, batchDiscount: 0.5, pricingSource: sources.openai, positioning: "Efficient model for visual reasoning and precise computer use.", qualityTier: "balanced" },
  { id: "gpt-6-luna", name: "GPT-6 Luna", provider: "OpenAI", inputPerMillion: 0.1, outputPerMillion: 0.5, cachedInputPerMillion: 0.01, cacheWritePerMillion: 0.125, cacheMinTokens: 1024, batchDiscount: 0.5, pricingSource: sources.openai, positioning: "Cost-sensitive, high-volume workloads.", qualityTier: "economy" },

  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "Anthropic", inputPerMillion: 4, outputPerMillion: 20, cachedInputPerMillion: 0.2, cacheWritePerMillion: 5, cacheMinTokens: 512, batchDiscount: 0.5, pricingSource: sources.anthropic, positioning: "Complex work requiring careful judgment.", qualityTier: "frontier" },
  { id: "claude-fable-5-2", name: "Claude Fable 5.2", provider: "Anthropic", inputPerMillion: 8, outputPerMillion: 40, cachedInputPerMillion: 0.2, cacheWritePerMillion: 10, cacheMinTokens: 512, batchDiscount: 0.5, pricingSource: sources.anthropic, positioning: "Current high-end model for demanding reasoning and long-horizon agentic work.", qualityTier: "frontier" },
  { id: "claude-opus-5-6", name: "Claude Opus 5.6", provider: "Anthropic", inputPerMillion: 4, outputPerMillion: 20, cachedInputPerMillion: 0.2, cacheWritePerMillion: 5, cacheMinTokens: 512, batchDiscount: 0.5, pricingSource: sources.anthropic, positioning: "Current model for long-running agentic coding and knowledge work.", qualityTier: "frontier" },
  { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", provider: "Anthropic", inputPerMillion: 2, outputPerMillion: 10, cachedInputPerMillion: 0.1, cacheWritePerMillion: 2.5, cacheMinTokens: 512, batchDiscount: 0.5, pricingSource: sources.anthropic, positioning: "Current speed and intelligence balance for everyday work.", qualityTier: "balanced" },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "Anthropic", inputPerMillion: 2, outputPerMillion: 10, cachedInputPerMillion: 0.1, cacheWritePerMillion: 2.5, cacheMinTokens: 512, batchDiscount: 0.5, pricingSource: sources.anthropic, positioning: "Balanced model for everyday tasks and coding.", qualityTier: "balanced" },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "Anthropic", inputPerMillion: 0.1, outputPerMillion: 0.5, cachedInputPerMillion: 0.01, cacheWritePerMillion: 0.125, cacheMinTokens: 512, batchDiscount: 0.5, pricingSource: sources.anthropic, positioning: "High-volume, latency-sensitive tasks; rates rise for prompts over 100k tokens.", qualityTier: "economy" },

  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", provider: "Google", inputPerMillion: 4, outputPerMillion: 20, cachedInputPerMillion: 0.2, cacheWritePerMillion: 4, cacheMinTokens: 4096, cacheUncachedTailTokens: 2050, batchDiscount: 0.5, pricingSource: sources.google, positioning: "Most capable reasoning for complex engineering, science, and agents.", qualityTier: "frontier" },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", provider: "Google", inputPerMillion: 3, outputPerMillion: 15, cachedInputPerMillion: 0.15, cacheWritePerMillion: 3, cacheMinTokens: 4096, cacheUncachedTailTokens: 2050, batchDiscount: 0.5, pricingSource: sources.google, positioning: "Frontier-level model for complex engineering and knowledge work.", qualityTier: "balanced" },
  { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", provider: "Google", inputPerMillion: 1.5, outputPerMillion: 7.5, cachedInputPerMillion: 0.075, cacheWritePerMillion: 1.5, cacheMinTokens: 4096, cacheUncachedTailTokens: 2050, batchDiscount: 0.5, pricingSource: sources.google, positioning: "Fast, efficient model for everyday coding and agents.", qualityTier: "economy" },

  { id: "mistral-large-4", name: "Mistral Large 4", provider: "Mistral", inputPerMillion: 0.7, outputPerMillion: 2.1, cachedInputPerMillion: 0.07, cacheWritePerMillion: 0.7, cacheMinTokens: 64, batchDiscount: 0.5, pricingSource: sources.mistral, positioning: "Flagship open-weight model for complex coding and agentic work.", qualityTier: "frontier" },
  { id: "mistral-small-2603", name: "Mistral Small 4", provider: "Mistral", inputPerMillion: 0.15, outputPerMillion: 0.6, cachedInputPerMillion: 0.015, cacheWritePerMillion: 0.15, cacheMinTokens: 64, batchDiscount: 0.5, pricingSource: sources.mistral, positioning: "Smaller general-purpose model.", qualityTier: "balanced" },
  { id: "mistral-5-nano", name: "Mistral 5 Nano", provider: "Mistral", inputPerMillion: 0.105, outputPerMillion: 0.3, cachedInputPerMillion: 0.0125, cacheWritePerMillion: 0.105, cacheMinTokens: 64, batchDiscount: 0.5, pricingSource: "https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview", positioning: "Public-preview model for high-volume, latency- and cost-sensitive reasoning; validate preview availability before relying on it.", qualityTier: "economy" },

  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "DeepSeek", inputPerMillion: 0.99, outputPerMillion: 2.97, cachedInputPerMillion: 0.033, cacheWritePerMillion: 0.99, cacheMinTokens: 1, pricingSource: sources.deepseek, positioning: "Higher-capability DeepSeek model; displayed cost uses a labeled 50/50 peak/off-peak blend.", qualityTier: "frontier" },
  { id: "deepseek-v4.1-flash", name: "DeepSeek V4.1 Flash", provider: "DeepSeek", inputPerMillion: 0.225, outputPerMillion: 0.9, cachedInputPerMillion: 0.0045, cacheWritePerMillion: 0.225, cacheMinTokens: 1, pricingSource: sources.deepseek, positioning: "Lower-cost DeepSeek model; displayed cost uses a labeled 50/50 peak/off-peak blend.", qualityTier: "balanced" },

  { id: "openai/gpt-oss-120b", name: "GPT-OSS 120B", provider: "Groq", inputPerMillion: 0.33, outputPerMillion: 0.71, cachedInputPerMillion: 0.17, cacheWritePerMillion: 0.33, cacheMinTokens: 1024, pricingSource: sources.groq, positioning: "Larger hosted open-weight model with public token rates.", qualityTier: "balanced" },
  { id: "openai/gpt-oss-20b", name: "GPT-OSS 20B", provider: "Groq", inputPerMillion: 0.17, outputPerMillion: 0.36, cachedInputPerMillion: 0.09, cacheWritePerMillion: 0.17, cacheMinTokens: 1024, pricingSource: sources.groq, positioning: "Smaller hosted open-weight model with public token rates.", qualityTier: "economy" },
];

export function findPricedModel(provider: Provider, name: string): PricedModel | undefined {
  return pricedModels.find((model) => model.provider === provider && model.name === name);
}

export function getProviderModels(provider: Provider): PricedModel[] {
  return pricedModels.filter((model) => model.provider === provider);
}
