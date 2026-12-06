# Day 3: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## RolloutRecorder

[codex-rs/core/src/rollout/recorder.rs:50](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/rollout/recorder.rs#L50)

Identify the writer channel and inspect new and record_items. Follow send behavior when the bounded queue cannot accept immediately.

Read the full local snapshot at ../sources/codex-rs/core/src/rollout/recorder.rs.

## handle_tool_call

[codex-rs/core/src/tools/parallel.rs:49](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/tools/parallel.rs#L49)

Find the spawned task, cancellation select and read/write lock acquisition. Treat cancellation and dispatch as competing branches.

Read the full local snapshot at ../sources/codex-rs/core/src/tools/parallel.rs.
