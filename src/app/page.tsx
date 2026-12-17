"use client";

import { useEffect, useState } from "react";
import { analyseWorkload } from "../lib/engine";
import { topOptions } from "../lib/options";
import { MODELS } from "../lib/pricing";
import type { Quality, TaskType, WorkloadLine } from "../lib/types";

// Browser storage key
const KEY = "tokenledger:v1";

// Default workload uses a model available in pricing.ts
const blank = (): WorkloadLine => ({
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40000,
  inputTokens: 3000,
  outputTokens: 300,
  task: "chat",
  quality: "good_enough",
  prefixShare: 0.6,
  batchShare: 0,
});

const TASKS: [TaskType, string][] = [
  ["chat", "Chat"],
  ["classification", "Classification / extraction"],
  ["summarisation", "Summarisation"],
  ["code", "Code generation"],
  ["rag", "RAG / Q&A"],
  ["agentic", "Agentic / multi-step"],
];

const QUALITY: [Quality, string][] = [
  ["frontier", "Must stay frontier"],
  ["good_enough", "Good enough is fine"],
  ["cheapest", "Cheapest that works"],
];

const TIER = ["", "Small", "Mid-tier", "Frontier"];

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n < 100 ? 2 : 0,
  });

const providers = [...new Set(MODELS.map((m) => m.provider))];

// Restore saved workloads safely.
// Replace removed model IDs instead of crashing the calculator.
function restoreLines(saved: unknown): WorkloadLine[] {
  if (!Array.isArray(saved) || saved.length === 0) {
    return [blank()];
  }

  const restored = saved
    .filter(
      (item): item is Partial<WorkloadLine> =>
        item !== null &&
        typeof item === "object" &&
        !Array.isArray(item)
    )
    .slice(0, 10)
    .map((item): WorkloadLine => {
      const defaults = blank();

      const validModel =
        typeof item.modelId === "string" &&
        MODELS.some((model) => model.id === item.modelId);

      const validTask = TASKS.some(([value]) => value === item.task);
      const validQuality = QUALITY.some(
        ([value]) => value === item.quality
      );

      const safePositive = (value: unknown, fallback: number) =>
        typeof value === "number" &&
        Number.isFinite(value) &&
        value > 0
          ? value
          : fallback;

      const safeShare = (value: unknown, fallback: number) =>
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 1
          ? value
          : fallback;

      return {
        modelId: validModel ? item.modelId! : defaults.modelId,
        requestsPerMonth: Math.floor(
          safePositive(
            item.requestsPerMonth,
            defaults.requestsPerMonth
          )
        ),
        inputTokens: safePositive(
          item.inputTokens,
          defaults.inputTokens
        ),
        outputTokens: safePositive(
          item.outputTokens,
          defaults.outputTokens
        ),
        task: validTask ? item.task! : defaults.task,
        quality: validQuality ? item.quality! : defaults.quality,
        prefixShare: safeShare(
          item.prefixShare,
          defaults.prefixShare
        ),
        batchShare: safeShare(
          item.batchShare,
          defaults.batchShare
        ),
      };
    });

  return restored.length > 0 ? restored : [blank()];
}

export default function Home() {
  const [lines, setLines] = useState<WorkloadLine[]>([blank()]);
  const [ready, setReady] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Load current or previously saved form data.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);

      if (raw) {
        const saved: unknown = JSON.parse(raw);
        setLines(restoreLines(saved));
      }
    } catch {
      setLines([blank()]);
    }

    setReady(true);
  }, []);

  // Save valid workload data whenever the form changes.
  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      // Storage may be unavailable.
    }
  }, [lines, ready]);

  // Update one workload line.
  const set = (i: number, patch: Partial<WorkloadLine>) => {
    setSubmitted(false);

    setLines((previous) =>
      previous.map((line, index) =>
        index === i ? { ...line, ...patch } : line
      )
    );
  };

  const num = (value: string) => Math.max(0, Number(value) || 0);

  const out = ready && submitted
    ? analyseWorkload(lines)
    : null;

  return (
    <main>
      <h1>TokenLedger</h1>

      <p className="sub">
        Describe your LLM workload and see what you could save.
        Free, no login.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) setSubmitted(true);
        }}
      >
        {lines.map((l, i) => (
          <fieldset key={i} className="card">
            <legend>Workload line {i + 1}</legend>

            <div className="grid">
              {/* Current model */}
              <label>
                Current model
                <select
                  value={l.modelId}
                  onChange={(e) =>
                    set(i, { modelId: e.target.value })
                  }
                >
                  {providers.map((provider) => (
                    <optgroup key={provider} label={provider}>
                      {MODELS.filter(
                        (model) => model.provider === provider
                      ).map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.id}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              {/* Monthly requests */}
              <label>
                Requests / month
                <input
                  type="number"
                  min={1}
                  required
                  value={l.requestsPerMonth}
                  onChange={(e) =>
                    set(i, {
                      requestsPerMonth: num(e.target.value),
                    })
                  }
                />
              </label>

              {/* Input tokens */}
              <label>
                Avg input tokens
                <input
                  type="number"
                  min={1}
                  required
                  value={l.inputTokens}
                  onChange={(e) =>
                    set(i, {
                      inputTokens: num(e.target.value),
                    })
                  }
                />
              </label>

              {/* Output tokens */}
              <label>
                Avg output tokens
                <input
                  type="number"
                  min={1}
                  required
                  value={l.outputTokens}
                  onChange={(e) =>
                    set(i, {
                      outputTokens: num(e.target.value),
                    })
                  }
                />
              </label>

              {/* Task type */}
              <label>
                Task type
                <select
                  value={l.task}
                  onChange={(e) =>
                    set(i, {
                      task: e.target.value as TaskType,
                    })
                  }
                >
                  {TASKS.map(([value, title]) => (
                    <option key={value} value={value}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>

              {/* Quality requirement */}
              <label>
                Quality requirement
                <select
                  value={l.quality}
                  onChange={(e) =>
                    set(i, {
                      quality: e.target.value as Quality,
                    })
                  }
                >
                  {QUALITY.map(([value, title]) => (
                    <option key={value} value={value}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>

              {/* Repeated prefix */}
              <label>
                Repeated prefix (% of input)
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={Math.round(l.prefixShare * 100)}
                  onChange={(e) =>
                    set(i, {
                      prefixShare:
                        Math.min(100, num(e.target.value)) / 100,
                    })
                  }
                />
              </label>

              {/* Batch share */}
              <label>
                Can wait 24h (% of requests)
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={Math.round(l.batchShare * 100)}
                  onChange={(e) =>
                    set(i, {
                      batchShare:
                        Math.min(100, num(e.target.value)) / 100,
                    })
                  }
                />
              </label>
            </div>

            {/* Remove workload line */}
            {lines.length > 1 && (
              <div className="row">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setSubmitted(false);
                    setLines(
                      lines.filter((_, index) => index !== i)
                    );
                  }}
                >
                  Remove line {i + 1}
                </button>
              </div>
            )}
          </fieldset>
        ))}

        <div className="row">
          <button
            type="button"
            className="ghost"
            disabled={!ready || lines.length >= 10}
            onClick={() => {
              setSubmitted(false);
              setLines([...lines, blank()]);
            }}
          >
            Add another line
          </button>

          <button type="submit" disabled={!ready}>
            Calculate savings
          </button>
        </div>
      </form>

      {/* Calculation results */}
      {out && (
        <section aria-live="polite">
          <h2>Your results</h2>

          {/* High savings message */}
          {out.banner === "meterline_cta" && (
            <div className="banner">
              <strong>
                You could capture even more with Meterline.
              </strong>{" "}
              Savings this large are what committed capacity and routing
              are built for. Book a call to explore the assumptions.
            </div>
          )}

          {/* Low savings message */}
          {out.banner === "low_savings" && (
            <div className="banner">
              <strong>Your setup is already efficient.</strong>{" "}
              We found under $50/month in estimated savings and
              won&apos;t invent more. Price-drop alerts for your stack
              are coming soon.
            </div>
          )}

          {/* Cost summary */}
          <div className="grid">
            <div className="card">
              <div className="mute">Current monthly spend</div>
              <div className="big">{usd(out.current)}</div>
            </div>

            <div className="card">
              <div className="mute">Optimised monthly spend</div>
              <div className="big">{usd(out.final)}</div>
            </div>

            <div className="card">
              <div className="mute">Annual savings</div>
              <div className="big good">
                {usd(out.annualSavings)}
              </div>
            </div>
          </div>

          {/* Detailed results for each workload line */}
          {out.results.map((r, i) => {
            const l = lines[i];

            const max = Math.max(
              ...Object.values(r.levers).map((value) =>
                Number.isFinite(value) ? value : 0
              ),
              0.0001
            );

            return (
              <article key={i} className="card">
                <h3>
                  Line {i + 1}: {l.modelId} → {r.targetModelId}
                  {r.routedToModelId
                    ? ` (+ route easy traffic to ${r.routedToModelId})`
                    : ""}
                </h3>

                <p>
                  {usd(r.current)} →{" "}
                  <strong>{usd(r.final)}</strong> per month,
                  saving{" "}
                  <strong className="good">
                    {usd(r.savings)}
                  </strong>
                  .{" "}
                  {r.targetModelId === l.modelId
                    ? "Your model already meets the quality bar, so savings come from pricing levers."
                    : `${r.targetModelId} meets your "${
                        QUALITY.find(
                          (q) => q[0] === l.quality
                        )?.[1]
                      }" requirement for ${l.task} at a lower price.`}
                </p>

                {/* Optimization step table */}
                <div className="tablewrap">
                  <table>
                    <caption className="mute">
                      Levers applied in order, each on the previous
                      subtotal
                    </caption>

                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>Monthly cost</th>
                        <th>Note</th>
                      </tr>
                    </thead>

                    <tbody>
                      {r.steps.map((step) => (
                        <tr key={step.label}>
                          <td>{step.label}</td>
                          <td>{usd(step.monthlyCost)}</td>
                          <td>{step.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Savings breakdown */}
                <h4>Savings by lever</h4>

                {(
                  [
                    ["Downgrade", r.levers.downgrade],
                    ["Caching", r.levers.caching],
                    ["Batch", r.levers.batch],
                    ["Routing", r.levers.routing],
                    ["Meterline 20%", r.levers.committed],
                  ] as const
                ).map(([name, value]) => (
                  <div className="lever" key={name}>
                    <span>{name}</span>

                    <div
                      className="bar"
                      style={{
                        width: `${
                          (Math.max(0, value) / max) * 100
                        }%`,
                      }}
                      aria-hidden="true"
                    />

                    <span>{usd(value)}</span>
                  </div>
                ))}

                {/* Cheapest alternatives */}
                <h4>Top 3 options for this line</h4>

                <div className="tablewrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Model</th>
                        <th>Quality tier</th>
                        <th>Monthly (cache + batch)</th>
                        <th>Trade-off</th>
                      </tr>
                    </thead>

                    <tbody>
                      {topOptions(l).map(({ model, cost }) => (
                        <tr key={model.id}>
                          <td>{model.id}</td>
                          <td>{TIER[model.tier]}</td>
                          <td>{usd(cost)}</td>
                          <td>
                            {model.tier === 3
                              ? "Frontier tier; validate on your workloads"
                              : model.tier === 2
                                ? "Balanced; test on your own prompts"
                                : "Lower tier; may miss hard inputs"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            );
          })}

          <p className="mute">
            All savings are estimates. Cache hit rate, routing
            suitability, and the 20% committed-capacity discount
            are assumptions, not guaranteed outcomes.
          </p>
        </section>
      )}
    </main>
  );
}