# TokenLedger

TokenLedger is a free web app that shows engineers and founders how much they could save on LLM API costs. You describe your workloads (model, volume, token sizes, task type, quality needs) and get an instant, deterministic breakdown of current spend, cheaper models that meet your quality bar, and the pricing levers you are missing. It is built as a lead-generation tool for Meterline (a fictional company selling committed-use LLM capacity at a discount).

**Live app:** https://tokenledger-sooty.vercel.app




## What works today

- Multi-line workload form: provider and model, requests per month, input and output tokens, task type (6), quality requirement (3), repeated-prefix share, 24h-batch share. Inputs persist across reloads (localStorage).
- Deterministic cost engine (TypeScript, no LLM, no network calls) with levers applied in a fixed order and an intermediate subtotal after every step.
- Results page: current monthly spend, optimised monthly spend, annual savings, per-line breakdown with a one-sentence reason, top 3 model options per line, and a chart of savings by lever.
- Honest banners: a Meterline call-to-action above $1,000/month savings, and a "your setup is already efficient" notice below $50/month.
- Intake schema validation (Zod) with fallback to the manual form, covered by tests.
- 9 automated tests (7 on the cost engine, 2 on intake validation) and a GitHub Actions CI pipeline running lint, type-check and tests.

## Not built yet (honest status)

- Plain-English intake endpoint (the schema and fallback logic exist and are tested; the LLM endpoint, rate limiting and spend cap are not wired up)
- Email capture, database storage and transactional email
- Public share URL and dynamic Open Graph image

## Quick start

Requires Node.js 20 or newer.

```bash
git clone https://github.com/kavya045586-hash/tokenledger.git
cd tokenledger
npm install
npm run dev        # http://localhost:3000
```

Checks (the same ones CI runs):

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

**Deploy:** import the GitHub repo on Vercel (framework preset: Next.js, defaults unchanged) and deploy. Every push to `main` redeploys.

**Environment variables:** the current version needs none. `.env.example` lists the server-side variables reserved for the features above (`LLM_API_KEY`, `LLM_DAILY_SPEND_CAP_USD`, `INTAKE_MAX_CHARS`, `INTAKE_RATE_LIMIT_PER_HOUR`, `DATABASE_URL`, `EMAIL_API_KEY`). No secrets are committed.

## Project layout

```
src/lib/pricing.ts   model prices and quality tiers (sources in PRICING_SOURCES.md)
src/lib/engine.ts    deterministic cost engine and lever order
src/lib/options.ts   top-3 model comparison
src/lib/intake.ts    Zod schema and fallback for LLM intake output
src/app/             Next.js UI (form and results)
tests/               vitest tests (see TESTS.md)
```

## Decisions

1. **No LLM in the math.** Cost calculation and recommendations are pure code, so the same input always gives the same, explainable answer. The only place an LLM belongs is turning free text into structured fields, where the output is validated against a schema and a manual form is always available. The cost is that the tool does less "magic", but every number can be traced.
2. **A fixed lever order with visible subtotals.** Levers run as: model downgrade, then prompt caching on the surviving model, then batch, then routing, then the flat 20% Meterline discount. Caching a model that was just replaced would count savings that do not exist. Each step starts from the previous subtotal, so contributions add up exactly to total savings, and a test enforces that. The trade-off is that lever contributions depend on order; I chose the order that matches how a team would actually adopt them.
3. **Quality tiers per model, with one stated exception.** Each model sits in one of three tiers (frontier, mid, small), backed by public benchmarks in `MODEL_TIERS.md`. As an engineering judgment, classification and extraction tasks accept one tier lower than the stated quality requirement, because small models handle structured tagging well. This is simpler than scoring every model per task, but less precise; the README of any real deployment should say users must test on their own prompts.
4. **Routing and cache assumptions are explicit, not measured.** Routing assumes a fixed share of easy requests per task type (for example 80% for classification, 20% for agentic work) and caching assumes a 90% hit rate on the repeated prefix. Where a provider's cache rates are unavailable, caching is skipped rather than guessed. I preferred conservative, labelled assumptions over false precision; the results page states them.
5. **Local persistence and a static-first app instead of accounts.** Form state lives in localStorage and the app renders statically on Vercel, so there is no login, no backend dependency for the core journey, and fast mobile loads. The trade-off is that state is per browser and nothing is shared or saved server-side until the database and share-URL features are added.

## Further documentation

`ARCHITECTURE.md`, `BUILD_LOG.md`, `DEVLOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md` and `METRICS.md` are at the repo root.
