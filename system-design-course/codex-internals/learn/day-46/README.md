# Lesson 46: Agent planning as feedback under partial observation

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

The agent can revise its plan after reading a file or seeing a failed test.

## Why this layer follows

Planning must account for observations, uncertainty and the value of another tool call.

## Under the hood

The runtime maintains concrete state and interaction history. A conceptual POMDP models hidden environment state, actions and noisy observations. This formalism helps analyze behavior but does not prove Codex implements a Bayesian belief filter or optimal planner. A useful plan changes when evidence invalidates its assumptions.

## Theory

Value of information compares the best expected decision after a measurement with the current best decision, minus measurement cost. An informative read can have positive value without mutating anything. A redundant expensive test can have negative net value.

## Mathematical model

VOI(a)=\mathbb E_o[\max_d\mathbb E[U(d,s)|o,a]]-\max_d\mathbb E[U(d,s)]-c(a)

- Specify hypotheses, utilities and the observation model.
- Calculate optimal decisions before and after possible observations.
- Subtract measurement cost; do not assume every extra tool call improves utility.

Use the diagnostic fixture with prior x%, sensitivity 0.9 and false-positive rate 0.1. Compute the bug posterior after failure, then discuss which decision it changes.

## Experiment

Build a tiny deterministic agent harness with two hypotheses, one read and one test. Explain why deterministic tools do not make model decisions infallible.

## Explain it back

Give a positive-information measurement with negative net value.

Worked reasoning: A costly measurement can reduce uncertainty while never changing the optimal action or improving utility enough to cover its cost.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
