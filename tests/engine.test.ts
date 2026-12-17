import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload, costOn, requiredTier } from "../src/lib/engine";
import { getModel } from "../src/lib/pricing";
import type { WorkloadLine } from "../src/lib/types";

const base: WorkloadLine = { modelId: "gpt-6.3-astra", requestsPerMonth: 100000, inputTokens: 1000, outputTokens: 200,
  task: "chat", quality: "good_enough", prefixShare: 0.5, batchShare: 0.2 };

describe("cost engine", () => {
  it("computes current cost from per-token prices", () => {
    // 100k * (1000*8 + 200*40) / 1e6 = 1600
    expect(analyseLine(base).current).toBeCloseTo(1600, 6);
  });
  it("downgrades to a cheaper eligible model", () => {
    const r = analyseLine(base);
    expect(getModel(r.targetModelId).tier).toBeGreaterThanOrEqual(requiredTier("chat", "good_enough"));
    expect(r.levers.downgrade).toBeGreaterThan(0);
  });
  it("keeps a frontier model when quality is 'must stay frontier'", () => {
    const r = analyseLine({ ...base, quality: "frontier" });
    expect(getModel(r.targetModelId).tier).toBe(3);
    expect(r.levers.routing).toBe(0);
  });
  it("never double counts: lever contributions sum to total savings", () => {
    const r = analyseLine(base);
    const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(r.savings, 9);
    expect(r.steps.map((s) => s.monthlyCost).every((v, i, a) => i === 0 || v <= a[i - 1] + 1e-9)).toBe(true);
  });
  it("prices caching on the surviving model, not the replaced one", () => {
    const r = analyseLine(base);
    const target = getModel(r.targetModelId);
    const expected = costOn(target, base, { cache: false, batch: false }) - costOn(target, base, { cache: true, batch: false });
    expect(r.levers.caching).toBeCloseTo(expected, 9);
  });
  it("applies exactly 20% committed discount last", () => {
    const r = analyseLine(base);
    expect(r.final).toBeCloseTo(r.steps[4].monthlyCost * 0.8, 9);
  });
  it("is honest when setup is already efficient (low-savings banner)", () => {
    const tiny: WorkloadLine = { ...base, modelId: "openai/gpt-oss-20b", requestsPerMonth: 1000, quality: "cheapest" };
    expect(analyseWorkload([tiny]).banner).toBe("low_savings");
  });
});

