# Day 1: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## Codex

[codex-rs/core/src/codex.rs:178](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/codex.rs#L178)

Inspect the submission sender and event receiver fields. Their types establish an asynchronous interface, not a model implementation. Follow submit and next_event to see the two directions.

Read the full local snapshot at ../sources/codex-rs/core/src/codex.rs.

## ThreadManager

[codex-rs/core/src/thread_manager.rs:49](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/thread_manager.rs#L49)

Inspect its shared state and the map of thread handles. Follow start_thread into creation rather than assuming that every user message starts a new OS process.

Read the full local snapshot at ../sources/codex-rs/core/src/thread_manager.rs.

## CommandSpec

[codex-rs/core/src/sandboxing/mod.rs:30](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/sandboxing/mod.rs#L30)

Identify program, arguments, cwd, environment and expiration. These are execution inputs; no prose instruction can substitute for constructing them correctly.

Read the full local snapshot at ../sources/codex-rs/core/src/sandboxing/mod.rs.
