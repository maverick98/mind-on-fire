# Lesson 42: Async execution, ownership and cancellation

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

An interrupt can stop the agent’s next steps while a subprocess or external request has an uncertain outcome.

## Why this layer follows

Cancellation is cooperative across components. A stop control is not a transaction rollback.

## Under the hood

Async runtimes suspend tasks while waiting; channels pass messages between owners. Rust ownership and Arc handles control local memory lifetime, not semantic correctness of remote actions. Cancellation signals must reach the responsible task or process. A completed external mutation can survive cancellation or a lost response.

## Theory

Separate safety (“no invalid transition”) from liveness (“eventually terminates”). A cancellation request is an event; cancellation completion is another observation. Shared ownership keeps an allocation alive until the final strong reference is dropped. It does not imply serialized access without synchronization.

## Mathematical model

N_{strong}=1+c-d\quad\text{while the allocation remains live}

- Start from one strong owner in the toy model.
- Add c clones and subtract d dropped handles.
- When the last strong reference disappears, resource cleanup follows the type/runtime rules; external operations need separate lifecycle handling.

The fixture starts with one handle and performs x−1 additional clones with no drops, leaving x strong handles.

## Experiment

Draw a cancellation race around a file write. Identify one safe retry and one unsafe retry.

## Explain it back

A remote write was sent, then the connection broke before acknowledgement. What state should you report?

Worked reasoning: An uncertain outcome until a supported state read or idempotency mechanism resolves it. Neither success nor “nothing happened” is justified.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
