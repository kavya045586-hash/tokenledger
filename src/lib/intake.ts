import { z } from "zod";
import { MODELS } from "./pricing";

// Valid model IDs are taken directly from pricing.ts
const ids = MODELS.map((m) => m.id) as [string, ...string[]];

// Validate each workload line
export const IntakeLine = z.object({
  modelId: z.enum(ids),

  requestsPerMonth: z.number().int().positive().max(1e10),

  inputTokens: z.number().positive().max(2e6),

  outputTokens: z.number().positive().max(2e6),

  task: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]),

  quality: z.enum([
    "frontier",
    "good_enough",
    "cheapest",
  ]),

  prefixShare: z.number().min(0).max(1),

  batchShare: z.number().min(0).max(1),

  // Fields inferred by the AI rather than explicitly provided
  inferred: z.array(z.string()),
});

// Validate the complete workload
export const IntakeSchema = z.object({
  lines: z.array(IntakeLine).min(1).max(10),
});

export type IntakeResult = z.infer<typeof IntakeSchema>;

export type IntakeOutcome =
  | { ok: true; data: IntakeResult }
  | {
      ok: false;
      reason: string;
      fallback: "manual_form";
    };

// Validate AI-generated JSON.
// Invalid responses fall back to manual input.
export function parseIntake(
  raw: string | null | undefined
): IntakeOutcome {

  const fail = (reason: string): IntakeOutcome => ({
    ok: false,
    reason,
    fallback: "manual_form",
  });

  if (!raw || !raw.trim()) {
    return fail(
      "AI intake returned nothing or timed out. Please use the manual form."
    );
  }

  // Remove optional Markdown JSON code fences
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*\r?\n/i, "")
    .replace(/\r?\n```\s*$/, "")
    .trim();

  let json: unknown;

  try {
    json = JSON.parse(cleaned);
  } catch {
    return fail(
      "AI intake returned invalid JSON. Please use the manual form."
    );
  }

  // Validate model names and workload fields
  const result = IntakeSchema.safeParse(json);

  if (!result.success) {
    return fail(
      "AI intake returned data we could not trust. Please use the manual form."
    );
  }

  return {
    ok: true,
    data: result.data,
  };
}