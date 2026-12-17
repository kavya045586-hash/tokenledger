# TokenLedger

TokenLedger is a free LLM cost optimizer for Meterline, a fictional company. It estimates workload costs and shows a deterministic breakdown of potential savings from model selection, caching, and pricing adjustments. The estimates depend on published API pricing assumptions and are not a replacement for actual provider billing.

## Current status

Project notes list the cost engine, validated intake with manual fallback, persisted workload form, results page, tests, and CI as implemented. The intake endpoint, database/email features, share page, and Open Graph image are not yet implemented.

## Live application and demo

- **Live URL:** Not provided yet.
- **Demo video:** Not recorded or linked yet.

## Screenshots

Real screenshots still need to be captured and linked here:

1. Workload intake form.
2. Cost estimation and savings breakdown.
3. Input validation or manual fallback.

## Run locally

```bash
npm install
npm test
npm run lint
npm run typecheck
npm run dev
```

Open `http://localhost:3000`. These are the commands recorded in the original project notes, not independently verified without `package.json`.

## Environment variables

No environment variable names were present in the provided files. Add the actual names from `.env.example` or the source code if any are required. Never publish secret values.

## Decisions and trade-offs

1. **Deterministic calculation:** Easy to audit and test, but cannot model all provider billing exceptions.
2. **Manual fallback for intake errors:** Keeps the optimizer usable when data parsing fails, but requires extra user input.
3. **Reload persistence:** Preserves the workload without a backend, but does not sync across devices.
4. **Separate optimization levers:** Makes savings explainable and avoids double counting, but increases calculation complexity.
5. **Curated pricing table:** Simple and predictable, but prices and model IDs must be reviewed frequently against official provider documentation.

## Testing

See [TESTS.md](TESTS.md) for the original documented scenarios and test commands.
