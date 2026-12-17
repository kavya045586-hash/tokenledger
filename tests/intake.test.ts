import { describe, expect, it } from "vitest";
import { parseIntake } from "../src/lib/intake";

const good = { lines: [{ modelId: "gpt-6.3-astra", requestsPerMonth: 40000, inputTokens: 3000, outputTokens: 300,
  task: "chat", quality: "good_enough", prefixShare: 0.6, batchShare: 0, inferred: ["inputTokens", "prefixShare"] }] };

describe("intake validation", () => {
  it("accepts valid JSON (even in code fences) and keeps inferred flags", () => {
    const r = parseIntake("```json\n" + JSON.stringify(good) + "\n```");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.lines[0].inferred).toContain("prefixShare");
  });
  it("falls back to manual form on invalid JSON, schema violations, unknown models, and timeouts", () => {
    const bad = JSON.stringify({ lines: [{ ...good.lines[0], modelId: "gpt-9000" }] });
    for (const raw of ["not json", bad, '{"lines":[]}', null]) {
      const r = parseIntake(raw as string | null);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.fallback).toBe("manual_form");
    }
  });
});

