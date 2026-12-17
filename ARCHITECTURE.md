# Architecture

> Status legend: **[built]** exists in the repo today, **[planned]** is designed but not yet shipped. Update the tags as you ship, and delete anything you do not build.

## System diagram
```mermaid
flowchart LR
  U[Visitor browser] -->|plain-English text| API[/api/intake serverless route/]
  API -->|rate limit + length + spend cap| G{Guards}
  G -->|pass| LLM[LLM, JSON output]
  G -->|fail| M[Manual form fallback]
  LLM --> V[Zod schema validation]
  V -->|invalid / timeout| M
  V -->|valid, inferred fields tagged| R[Editable review table]
  M --> R
  R -->|user confirms| E[Deterministic cost engine]
  E --> P[Results page]
  P -->|email + save| DB[(Postgres)]
  DB --> S[Public share URL + OG image]
  DB --> Mail[Transactional email]
```

## End-to-end data flow
1. **Intake [planned]:** visitor types a description. The server checks per-IP rate limit, max length and the daily spend counter before calling the LLM.
2. **Validation [built]:** `src/lib/intake.ts` parses the model output with Zod. Any failure returns a clear message and the manual form. Inferred fields are listed in `inferred` so the UI can badge them.
3. **Review [planned]:** the user edits the extracted lines and confirms once. No cost is computed before that.
4. **Cost engine [built]:** `src/lib/engine.ts` is pure TypeScript with no network calls. Levers run in a fixed order (downgrade, caching on the surviving model, batch, routing, 20% committed) and every step returns a subtotal.
5. **Results [built]:** `src/app/page.tsx` renders headline numbers, per-line breakdown, top 3 models and the lever chart.
6. **Save and share [planned]:** on email submit the report row is stored; the public page omits email and company; the OG image is generated from the savings figure.

## Why this stack
- **Next.js + TypeScript:** one repo for UI and serverless API routes, so the LLM key never reaches the client. Static prerendering keeps mobile Lighthouse high. Dynamic OG images are supported natively.
- **Zod:** one schema is both the runtime validator and the TypeScript type.
- **Plain CSS:** no UI framework, so a smaller bundle.
- **Postgres (Neon or Supabase):** relational fit for reports and leads, free tier is enough.

## Keeping LLM cost and latency bounded [planned]
- Input capped at about 1,500 characters; output capped by `max_tokens`.
- Smallest suitable model for extraction. A call costs roughly a tenth of a cent, so $5/day is thousands of intakes.
- Hard daily cap stored in the database. When hit, the endpoint returns "AI intake is paused, use the manual form". The calculator keeps working.
- 5 intake calls per IP per hour; request timeout around 10 seconds.
- The engine never calls an LLM, so results are instant and free.

## Scaling to 10,000 reports a day
10,000/day is about 0.1 requests per second on average, so compute is not the issue. What would change:
- Move rate limiting and the spend counter from the database to Redis or edge KV.
- Cache identical intake descriptions by hash to cut LLM calls.
- Connection pooling for Postgres; write reports and emails through a queue.
- Cache OG images on the CDN.
- Version the pricing table and re-run saved reports in a background job when prices change.
- Add monitoring on LLM spend, failure rate and fallback rate.
