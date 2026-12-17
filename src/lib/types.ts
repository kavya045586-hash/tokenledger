export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";
export type Tier = 1 | 2 | 3; // 1 small, 2 mid, 3 frontier

export interface Model {
  id: string;
  provider: string;
  tier: Tier;
  /** USD per 1M tokens */
  input: number;
  output: number;
  cacheWrite: number;
  cacheRead: number;
  /** fraction off for batch API (0 if provider has none) */
  batchDiscount: number;
}

export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  /** 0..1 share of input that is a repeated prefix */
  prefixShare: number;
  /** 0..1 share of requests that can wait up to 24h */
  batchShare: number;
}

export interface Step { label: string; monthlyCost: number; note: string }
export interface LineResult {
  current: number;
  targetModelId: string;
  routedToModelId: string | null;
  steps: Step[]; // ordered subtotals, first = current
  levers: { downgrade: number; caching: number; batch: number; routing: number; committed: number };
  final: number;
  savings: number;
}
