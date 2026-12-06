# Lesson 21: Tool calls: structured intent becomes an operation

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A tool item can appear between two assistant messages, with arguments and a returned result.

## Why this layer follows

A model predicts a proposed action. The runtime must translate that proposal into a valid, authorized operation.

## Under the hood

A tool contract specifies its name, argument schema and result/error behavior. The router selects an implementation, validates input and dispatches it. Correlation identifies which result belongs to which call. Malformed, unavailable, unauthorized and failed operations are different outcomes that should not be collapsed into generic success.

## Theory

Model the boundary as a partial function with preconditions and typed errors. Syntactic validity is weaker than semantic validity: a perfectly shaped path may refer to the wrong file. Design contracts that expose enough provenance to diagnose failure without encouraging unsafe automatic retries.

## Mathematical model

\{P(args,state)\}\;call(args)\;\{Q(result,state')\lor E(error)\}

- P states required preconditions.
- Q specifies the intended postcondition on success.
- E describes controlled failures; a parsed JSON object alone establishes neither P nor Q.

A fixture returns one call record and one result record per operation. x operations therefore produce 2x complete records, excluding stream deltas.

## Experiment

Write a read_file contract with success, missing-file, denied-access and truncation cases. Explain why the path string alone is insufficient.

## Explain it back

How should a missing tool differ from a tool that ran and returned an error?

Worked reasoning: Missing capability is a dispatch/availability failure; execution error follows invocation. Preserve that distinction for retry and reporting.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
