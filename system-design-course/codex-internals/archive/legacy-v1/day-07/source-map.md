# Day 7: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## ModelClientSession

[codex-rs/core/src/client.rs:88](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/client.rs#L88)

Inspect session-local transport state. Do not identify a client session object with a neural hidden state.

Read the full local snapshot at ../sources/codex-rs/core/src/client.rs.

## build_tool_call

[codex-rs/core/src/tools/router.rs:59](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/tools/router.rs#L59)

Compare completed response variants and the call payloads built from them. Locate the caller to establish when routing occurs.

Read the full local snapshot at ../sources/codex-rs/core/src/tools/router.rs.
