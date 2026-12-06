# Day 18: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## record_items

[codex-rs/core/src/rollout/recorder.rs:215](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/rollout/recorder.rs#L215)

Follow filtering and queue submission. Identify what returning from this method actually establishes.

Read the full local snapshot at ../sources/codex-rs/core/src/rollout/recorder.rs.

## flush

[codex-rs/core/src/rollout/recorder.rs:235](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/rollout/recorder.rs#L235)

Inspect the acknowledgement path, then inspect the writer’s implementation to scope its guarantee.

Read the full local snapshot at ../sources/codex-rs/core/src/rollout/recorder.rs.

## get_rollout_history

[codex-rs/core/src/rollout/recorder.rs:245](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/rollout/recorder.rs#L245)

Trace parsing and reconstruction of saved records, including malformed-line handling.

Read the full local snapshot at ../sources/codex-rs/core/src/rollout/recorder.rs.
