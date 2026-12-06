# Day 5: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## submit

[codex-rs/core/src/codex.rs:331](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/codex.rs#L331)

Follow the public submission entry into the operation flow. Keep input admission distinct from completion.

Read the full local snapshot at ../sources/codex-rs/core/src/codex.rs.

## build_tool_call

[codex-rs/core/src/tools/router.rs:59](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/tools/router.rs#L59)

Trace how response variants become concrete call payloads. A proposed function call is routed according to its kind and available tool information.

Read the full local snapshot at ../sources/codex-rs/core/src/tools/router.rs.

## stream

[codex-rs/core/src/client.rs:243](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/client.rs#L243)

Locate the inference boundary. Follow its callers to see how a later request can incorporate prior observations.

Read the full local snapshot at ../sources/codex-rs/core/src/client.rs.
