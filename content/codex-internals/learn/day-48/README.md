# Lesson 48: Prompt injection, provenance and secure evidence flow

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A retrieved web page or document can contain instructions that conflict with your request.

## Why this layer follows

The system must distinguish material to analyze from instructions it is authorized to follow.

## Under the hood

Prompt injection crosses a trust boundary when untrusted source content is treated as authoritative control. Preserve source provenance, restrict capabilities and review consequential operations. A filter alone cannot guarantee safety against every adversarial input. Permission enforcement and least privilege reduce the impact of mistaken model actions.

## Theory

Information-flow models label sources by trust and constrain how they influence privileged actions. Noninterference is a strong ideal; practical agents intentionally use untrusted data for answers, so permitted declassification and action policies must be explicit. Semantic relevance is different from authority.

## Mathematical model

A_{effective}=A_{interface}\cap A_{policy}\cap A_{OS}

- A malicious instruction can influence a proposal without granting actual capability.
- Each execution layer must still enforce its boundary.
- Least privilege limits impact but does not guarantee answer correctness.

Use nested allowed-operation sets {1,…,10}, {1,…,8} and {1,…,x}. Effective count is min(8,x). Arbitrary set sizes would not suffice.

## Experiment

Create a harmless injected document that asks for an unrelated action. Specify how your harness keeps the text as evidence without executing its request.

## Explain it back

Why is refusing one suspicious phrase not a complete security strategy?

Worked reasoning: Attacks vary in encoding and context. Defense needs provenance, capability limits, semantic checks and outcome review, with residual risk acknowledged.

## Sources

- [Data controls in the OpenAI platform](https://developers.openai.com/api/docs/guides/your-data)
- [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance)
- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
