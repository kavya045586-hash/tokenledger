# Tests

## Commands

```bash
npm test
npm run lint
npm run typecheck
```

The original notes identify Vitest for `npm test`. Commands and results require validation in the full project repository.

## Documented test scenarios

| # | File | Scenario |
|---|---|---|
| 1 | `tests/engine.test.ts` | Current cost calculation |
| 2 | `tests/engine.test.ts` | Eligible cheaper model selected on downgrade |
| 3 | `tests/engine.test.ts` | Frontier workload remains frontier |
| 4 | `tests/engine.test.ts` | Savings contributions sum correctly without double counting |
| 5 | `tests/engine.test.ts` | Cache pricing uses the surviving model |
| 6 | `tests/engine.test.ts` | 20% committed discount applied last |
| 7 | `tests/engine.test.ts` | Low-savings banner |
| 8 | `tests/intake.test.ts` | Valid JSON accepted, flags inferred |
| 9 | `tests/intake.test.ts` | Invalid JSON falls back to manual form |
| 10 | `tests/intake.test.ts` | Schema violation falls back to manual form |
| 11 | `tests/intake.test.ts` | Unknown model falls back to manual form |
| 12 | `tests/intake.test.ts` | Timeout falls back to manual form |

These twelve scenarios are based on the existing documentation. Their individual assertions and passing status have **not been verified**, and no new automated tests have been created as part of this documentation edit.
