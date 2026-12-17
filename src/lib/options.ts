import { MODELS } from "./pricing";
import { costOn, requiredTier } from "./engine";
import type { Model, WorkloadLine } from "./types";

/**
 * Return the 3 cheapest eligible models.
 * Applies caching and batch discounts where supported.
 * Ignores models with invalid calculated costs.
 */
export function topOptions(
  l: WorkloadLine
): { model: Model; cost: number }[] {

  const need = requiredTier(l.task, l.quality);

  return MODELS
    .filter((model) => model.tier >= need)

    .map((model) => ({
      model,
      cost: costOn(model, l, {
        cache: true,
        batch: true,
      }),
    }))

    .filter((option) => Number.isFinite(option.cost))

    .sort((a, b) => a.cost - b.cost)

    .slice(0, 3);
}