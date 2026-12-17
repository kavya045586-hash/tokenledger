# Pricing sources

**Checked: 2026-12-17.** Prices shown in USD per 1 million tokens, unless stated otherwise. Standard paid API rates, not Batch/Flex/Priority, enterprise contracts, or special regional rates.

> **Before committing:** Compare each pricing entry in `src/lib/pricing.ts` against the exact model and billing tier below. This document updates the source references, but `src/lib/pricing.ts` was not supplied and has **not** been inspected or modified. Do not assume the code prices are validated.

## OpenAI

| Model | Input | Output | Cached input | Model status |
| --- | ---: | ---: | ---: | --- |
| `gpt-4.1` | $2.00 | $8.00 | $0.50 | Deprecated |
| `gpt-4.1-mini` | $0.40 | $1.60 | $0.10 | Deprecated |
| `gpt-4.1-nano` | $0.10 | $0.40 | $0.025 | Shut down |

- [GPT-4.1 official model pricing](https://platform.openai.com/docs/models/gpt-4.1) — checked 2026-12-17
- [GPT-4.1 mini official model pricing](https://platform.openai.com/docs/models/gpt-4.1-mini) — checked 2026-12-17
- [GPT-4.1 nano official model pricing](https://platform.openai.com/docs/models/gpt-4.1-nano) — checked 2026-12-17
- [OpenAI API pricing and prompt caching](https://platform.openai.com/docs/pricing) — checked 2026-12-17

**Caution:** Prompt caching prices are model-specific. Do not implement one global cache-read rate. Do not ship a shut-down model as an available selection.

## Anthropic

| Model | Input | Output | Cache read (hit) |
| --- | ---: | ---: | ---: |
| Claude Sonnet 5.5 | $2.00 | $10.00 | $0.10 |
| Claude Opus 5.5 | $4.00 | $20.00 | $0.20 |
| Claude Haiku 4.5 | $1.00 | $5.00 | $0.10 |

- [Anthropic official model and caching pricing](https://docs.anthropic.com/en/docs/about-claude/pricing) — checked 2026-12-17
- Distinguish cache writes from cache hits. Other models and long-context billing can differ.

## Google (Gemini API)

| Model and standard paid tier | Input | Output | Cached/context input |
| --- | ---: | ---: | ---: |
| `gemini-3.1-flash-lite` (text/image/video input) | $0.25 | $1.50 | $0.025 |
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.03 |
| `gemini-2.5-flash-lite` (text/image/video input) | $0.10 | $0.40 | $0.01 |

- [Google Gemini Developer API official pricing](https://ai.google.dev/gemini-api/docs/pricing) — checked 2026-12-17
- Modality, storage for cached tokens, batch tier, and long prompts can affect pricing.

## Mistral

- Official site's published API example: **Mistral Large: $0.50 input / $1.50 output** per 1M tokens.
- [Mistral official pricing](https://mistral.ai/pricing) — checked 2026-12-17
- This is an example quoted by the provider, **not a verification of every Mistral model**. Confirm exact model identifiers in `pricing.ts` before using these rates.

## DeepSeek

| Model, cache state and time | Input | Output |
| --- | ---: | ---: |
| `deepseek-flash`, peak, cache miss | $0.30 | $1.20 |
| `deepseek-flash`, off-peak, cache miss | $0.15 | $0.60 |
| `deepseek-flash`, peak, cache hit | $0.006 | $1.20 |
| `deepseek-flash`, off-peak, cache hit | $0.003 | $0.60 |

- [DeepSeek official models and pricing](https://api-docs.deepseek.com/quick_start/pricing) — checked 2026-12-17
- Peak windows shown by the provider: 01:00–04:00 and 06:00–10:00 UTC, Monday–Friday, excluding Chinese public holidays. Other times are off-peak. Pricing is not a single fixed rate.

## Groq (Llama and GPT-OSS)

| Model | Input | Output |
| --- | ---: | ---: |
| `openai/gpt-oss-120b` | $0.33 | $0.71 |
| `openai/gpt-oss-20b` | $0.17 | $0.36 |
| `llama-3.1-8b-instant` | Contact Sales | Contact Sales |
| `llama-3.3-70b-versatile` | Contact Sales | Contact Sales |

- [Groq supported models and official prices](https://console.groq.com/docs/models) — checked 2026-12-17
- The originally supplied [groq.com/pricing](https://groq.com/pricing) no longer exposes a price list; use the supported-models page above. Do **not** invent numerical Llama rates where Groq displays Contact Sales.

## Final pre-commit checklist

- [ ] Match each exact model ID in `src/lib/pricing.ts` to the provider's official page.
- [ ] Check input, output, cache-hit and cache-write pricing separately where applicable.
- [ ] Handle model shutdown/deprecation, tier differences, peak periods, currency and context length.
- [ ] Update the date within the TypeScript file only after its numbers are verified.
- [ ] Run project tests and review the price-calculation output before committing.
