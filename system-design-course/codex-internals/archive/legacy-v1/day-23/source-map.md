# Day 23: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## handle_tool_call

[codex-rs/core/src/tools/parallel.rs:49](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/tools/parallel.rs#L49)

Inspect per-tool parallel support and read/write lock selection. Availability of concurrency is explicitly mediated.

Read the full local snapshot at ../sources/codex-rs/core/src/tools/parallel.rs.

## ConfiguredToolSpec

[codex-rs/core/src/tools/registry.rs:153](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/tools/registry.rs#L153)

Identify the parallel-support field and trace how configured specs reach the router.

Read the full local snapshot at ../sources/codex-rs/core/src/tools/registry.rs.
