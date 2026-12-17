# Model tiers

**Reviewed:** 2026-12-17. This file lists the model IDs and tier numbers currently in `src/lib/pricing.ts`. Tiers are **TokenLedger product heuristics**, not provider certifications or universally validated benchmark ranks.

## How the engine uses tiers

- **3: frontier**: required when the user selects "must stay frontier".
- **2: mid**: minimum for "good enough" on most workloads.
- **1: small**: minimum for "cheapest that works".
- **Judgment (J):** For classification/extraction only, the "good enough" threshold is relaxed to tier 1. This saves money but must be validated on the customer's tagged examples. "Must stay frontier" is never relaxed.

## Model placements and specific sources

| Provider | Model ID | Tier | Relevant official documentation | Rationale / judgment |
|---|---|---:|---|---|
| OpenAI | `gpt-6.3-astra` | 3 | [GPT-6.3 Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra) | Flagship model for difficult reasoning and coding. |
| OpenAI | `gpt-6.2-sol` | 2 | [GPT-6.2 Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol) | Balanced capability and cost; mid is a product judgment. |
| OpenAI | `gpt-6-luna` | 1 | [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) | Cost-sensitive, high-volume work. |
| Anthropic | `claude-opus-5-5` | 3 | [Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/overview) | High-capability agentic model. |
| Anthropic | `claude-sonnet-5-5` | 2 | [Claude Sonnet 5.5](https://platform.claude.com/docs/en/models/sonnet-5-5/overview) | Speed/intelligence balance. |
| Anthropic | `claude-haiku-5-5` | 1 | [Claude Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview) | Designed for high-volume, latency-sensitive tasks. |
| Google | `gemini-4-carbon` | 3 | [Gemini 4 Carbon](https://ai.google.dev/gemini-api/docs/models/gemini-4-carbon) | Strongest reasoning family in selected set. |
| Google | `gemini-3.8-flash` | 2 | [Gemini 3.8 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash) | Flash family used as a cost/capability compromise. |
| Google | `gemini-3.5-flash-lite` | 1 | [Gemini 3.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite) | High-throughput, low-cost tier. |
| Mistral | `mistral-large-4` | 3 | [Mistral Large 4](https://docs.mistral.ai/models/mistral-large-4-0) | Top generalist model in chosen Mistral group. |
| Mistral | `magistral-medium` | 2 | [Magistral Medium](https://docs.mistral.ai/models/magistral-medium) | Intermediate specialist reasoning option (J: not directly equivalent to generalist mid). |
| Mistral | `mistral-small-4` | 1 | [Mistral Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03) | Efficient smaller generalist; size does not imply weak performance on every task. |
| DeepSeek | `deepseek-v4-pro` | 3 | [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) | More capable priced Pro option (J). |
| DeepSeek | `deepseek-flash` | 2 | [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) | More economical Flash option (J). |
| Groq | `openai/gpt-oss-120b` | 3 | [Groq GPT-OSS 120B](https://console.groq.com/docs/model/openai/gpt-oss-120b) | **J: frontier within this limited Groq subset only**, not established equivalent to top closed flagships. |
| Groq | `openai/gpt-oss-20b` | 1 | [Groq GPT-OSS 20B](https://console.groq.com/docs/model/openai/gpt-oss-20b) | Smaller and generally cheaper option. |

## Unsupported tier gaps

- DeepSeek has no separately selected small (tier 1) model in this table.
- Groq has no selected middle (tier 2) model. The former Llama 4 Maverick frontier assignment has been removed from the engine's current model selection. Groq lists some Llama models as enterprise-only with "Contact Sales" pricing, so they are not part of this public-rate comparison.
- Tier gaps must **not** silently become fake models. Cross-provider routing must respect user restrictions and eligible task capability.

## Evidence and limitations

- [Arena leaderboard](https://arena.ai/leaderboard): useful for broad user-preference comparisons, not a guarantee of quality for an individual enterprise workload.
- [Artificial Analysis](https://artificialanalysis.ai): model intelligence, cost and speed comparisons; settings and evaluation dates matter.
- [SWE-bench](https://www.swebench.com): software engineering issue resolution, not classification or summarization.
- [LiveCodeBench](https://livecodebench.github.io/leaderboard.html): code benchmarks; not a universal model ranking.

**Judgment (J):** Estimated fractions of requests eligible for smaller models are classification 80%, chat 60%, summarisation 60%, RAG 50%, code 30%, and agentic 20%. These percentages are assumptions, **not measured workload statistics**. Results must label them clearly and should be replaced by customer-specific evaluations.

**Judgment (J):** A single tier cannot express task-specific accuracy, tool use, reliability, latency, context limits, or different reasoning effort settings. Before recommending a downgrade, run representative task evaluations and check required features.

## Sync rule

Any model replacement or tier change must be made **both** here and in `src/lib/pricing.ts`, and corresponding rates must be checked in `PRICING_SOURCES.md`. Changes to the tier policy should be reflected in engine tests. This document matches the present 16 IDs and tiers in the supplied `pricing.ts`; no TypeScript tier values were changed in this review.
