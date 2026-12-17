import type { Model } from "./types";

// USD per million text tokens; standard, global API rates for short prompts.
// Verified against official provider price tables on 2026-12-17.
// The existing Model shape cannot represent temporal, context-length or cache-storage
// rates. NaN means a feature-specific public rate is not available or not verified;
// callers should reject that option rather than treat it as free.
export const CHECKED = "2026-12-17";

const m = (
  provider: string, id: string, tier: 1 | 2 | 3,
  input: number, output: number, cacheWrite: number, cacheRead: number, batchDiscount: number,
): Model => ({ provider, id, tier, input, output, cacheWrite, cacheRead, batchDiscount });

const NA = Number.NaN;

export const MODELS: Model[] = [
  // OpenAI: 30-minute cache-write pricing. Long-context rates may differ.
  m("OpenAI", "gpt-6.3-astra", 3, 8, 40, 10, 0.4, 0.5),
  m("OpenAI", "gpt-6.2-sol", 2, 2, 10, 2.5, 0.1, 0.5),
  m("OpenAI", "gpt-6-luna", 1, 0.1, 0.5, 0.125, 0.01, 0.5),

  // Anthropic: 5-minute cache writes, global inference, short prompts.
  // Haiku 5.5 is priced higher when the prompt exceeds 100K tokens.
  m("Anthropic", "claude-opus-5-5", 3, 4, 20, 5, 0.2, 0.5),
  m("Anthropic", "claude-sonnet-5-5", 2, 2, 10, 2.5, 0.1, 0.5),
  m("Anthropic", "claude-haiku-5-5", 1, 0.1, 0.5, 0.125, 0.01, 0.5),

  // Google: explicit cache writes are not priced per token: storage may cost
  // extra. Cache read values represent the published cached-input token rate.
  m("Google", "gemini-4-carbon", 3, 4, 20, NA, 0.2, 0.5),
  m("Google", "gemini-3.8-flash", 2, 0.75, 3.75, NA, 0.075, 0.5),
  m("Google", "gemini-3.5-flash-lite", 1, 0.3, 2.5, NA, 0.03, 0.5),

  // Mistral: unsupported or unpublished cache classes are intentionally NaN.
  m("Mistral", "mistral-large-4", 3, 0.7, 2.1, NA, 0.07, 0.5),
  m("Mistral", "magistral-medium", 2, 2, 5, NA, NA, 0.5),
  m("Mistral", "mistral-small-4", 1, 0.15, 0.6, NA, NA, 0.5),

  // DeepSeek: PEAK prices, for cache misses and hits respectively.
  // Actual off-peak rates are 50% of peak; no Batch API discount claimed.
  // No separately priced small model is published.
  m("DeepSeek", "deepseek-v4-pro", 3, 1.32, 3.96, NA, 0.044, 0),
  m("DeepSeek", "deepseek-flash", 2, 0.3, 1.2, NA, 0.006, 0),

  // Groq: enterprise Llama models have Contact Sales rather than public rates.
  // Use only publicly priced, production GPT-OSS models here.
  m("Groq", "openai/gpt-oss-120b", 3, 0.33, 0.71, NA, NA, 0),
  m("Groq", "openai/gpt-oss-20b", 1, 0.17, 0.36, NA, NA, 0),
];

export const getModel = (id: string): Model => {
  const found = MODELS.find((x) => x.id === id);
  if (!found) throw new Error(`Unknown model: ${id}`);
  return found;
};
