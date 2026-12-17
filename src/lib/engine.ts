import { MODELS, getModel } from "./pricing";
import type {
  LineResult, Model, Quality, Step, TaskType, Tier, WorkloadLine
} from "./types";

// Meterline committed-capacity discount: assumed flat 20%.
export const COMMITTED_DISCOUNT = 0.2;

// Assumed cache hit rate.
export const CACHE_HIT_RATE = 0.9;

// Assumed share of requests suitable for smaller models.
export const ROUTING_SPLIT: Record<TaskType, number> = {
  classification: 0.8,
  chat: 0.6,
  summarisation: 0.6,
  rag: 0.5,
  code: 0.3,
  agentic: 0.2,
};

// Minimum quality tier.
export function requiredTier(task: TaskType, quality: Quality): Tier {
  if (quality === "frontier") return 3;

  const base: Tier = quality === "good_enough" ? 2 : 1;

  if (task === "classification" && base > 1) {
    return (base - 1) as Tier;
  }

  return base;
}

interface Flags {
  cache: boolean;
  batch: boolean;
}

// Only use cache prices when both required rates are available.
function supportsCache(model: Model): boolean {
  return (
    Number.isFinite(model.cacheRead) &&
    Number.isFinite(model.cacheWrite)
  );
}

// Monthly cost of a workload on a specific model.
export function costOn(
  model: Model,
  l: WorkloadLine,
  flags: Flags,
  share = 1
): number {
  let inputRate = model.input;

  if (flags.cache && supportsCache(model)) {
    const cachedRate =
      CACHE_HIT_RATE * model.cacheRead +
      (1 - CACHE_HIT_RATE) * model.cacheWrite;

    const proposedRate =
      (1 - l.prefixShare) * model.input +
      l.prefixShare * cachedRate;

    // Caching is optional. Never apply it if it increases cost.
    inputRate = Math.min(model.input, proposedRate);
  }

  const perReq =
    (l.inputTokens * inputRate +
      l.outputTokens * model.output) / 1e6;

  const batchFactor = flags.batch
    ? 1 - l.batchShare * model.batchDiscount
    : 1;

  return perReq * l.requestsPerMonth * share * batchFactor;
}

// Find the cheapest eligible model using this workload's token mix.
export function cheapestEligible(
  l: WorkloadLine,
  current: Model
): Model {
  const need = requiredTier(l.task, l.quality);

  const eligible = MODELS.filter((m) => m.tier >= need);

  const base = (model: Model) =>
    costOn(model, l, { cache: false, batch: false });

  const best = eligible.reduce((a, b) =>
    base(b) < base(a) ? b : a
  );

  if (current.tier >= need && base(current) <= base(best)) {
    return current;
  }

  return best;
}

// Find the cheapest small model for the actual workload.
function smallestCheapest(l: WorkloadLine): Model {
  const smallModels = MODELS.filter((m) => m.tier === 1);

  return smallModels.reduce((a, b) =>
    costOn(a, l, { cache: true, batch: true }) <=
    costOn(b, l, { cache: true, batch: true })
      ? a
      : b
  );
}

/*
  Optimization order:
  1. Downgrade
  2. Caching
  3. Batch
  4. Routing
  5. Committed discount

  Each lever uses the previous subtotal to avoid double counting.
*/
export function analyseLine(l: WorkloadLine): LineResult {
  const cur = getModel(l.modelId);

  const current = costOn(cur, l, {
    cache: false,
    batch: false,
  });

  // Step 1: downgrade.
  const target = cheapestEligible(l, cur);

  const s1 = costOn(target, l, {
    cache: false,
    batch: false,
  });

  // Step 2: caching on the surviving model.
  const s2 = costOn(target, l, {
    cache: true,
    batch: false,
  });

  // Step 3: batch discount.
  const s3 = costOn(target, l, {
    cache: true,
    batch: true,
  });

  // Step 4: route eligible easy traffic to a smaller model.
  const r =
    l.quality === "frontier" ? 0 : ROUTING_SPLIT[l.task];

  let s4 = s3;
  let routedTo: string | null = null;

  if (r > 0 && target.tier > 1) {
    const small = smallestCheapest(l);

    const routed =
      (1 - r) *
        costOn(
          target,
          l,
          { cache: true, batch: true }
        ) +
      costOn(
        small,
        l,
        { cache: true, batch: true },
        r
      );

    if (routed < s3) {
      s4 = routed;
      routedTo = small.id;
    }
  }

  // Step 5: committed discount, applied last.
  const s5 = s4 * (1 - COMMITTED_DISCOUNT);

  const steps: Step[] = [
    {
      label: "Current",
      monthlyCost: current,
      note: `${cur.id} at list price`,
    },
    {
      label: "After downgrade",
      monthlyCost: s1,
      note: `${target.id} (tier ${target.tier})`,
    },
    {
      label: "After caching",
      monthlyCost: s2,
      note: supportsCache(target)
        ? `on ${target.id}, up to ${CACHE_HIT_RATE * 100}% assumed hit rate`
        : "Caching skipped: rates unavailable",
    },
    {
      label: "After batch",
      monthlyCost: s3,
      note: "24h-tolerant share only",
    },
    {
      label: "After routing",
      monthlyCost: s4,
      note: routedTo
        ? `${r * 100}% easy requests -> ${routedTo}`
        : "not applicable",
    },
    {
      label: "After Meterline",
      monthlyCost: s5,
      note: "assumed flat 20% committed discount",
    },
  ];

  return {
    current,
    targetModelId: target.id,
    routedToModelId: routedTo,
    steps,
    levers: {
      downgrade: current - s1,
      caching: s1 - s2,
      batch: s2 - s3,
      routing: s3 - s4,
      committed: s4 - s5,
    },
    final: s5,
    savings: current - s5,
  };
}

// Aggregate all workload lines.
export function analyseWorkload(lines: WorkloadLine[]) {
  const results = lines.map(analyseLine);

  const current = results.reduce(
    (total, result) => total + result.current,
    0
  );

  const final = results.reduce(
    (total, result) => total + result.final,
    0
  );

  const monthlySavings = current - final;

  return {
    results,
    current,
    final,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    banner:
      monthlySavings > 1000
        ? "meterline_cta"
        : monthlySavings < 50
          ? "low_savings"
          : "none",
  } as const;
}