# Day 10: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## build_responses_request

[codex-rs/core/src/client.rs:265](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/client.rs#L265)

Inspect request construction and its delegated implementation. Identify what is client-visible versus provider-controlled.

Read the full local snapshot at ../sources/codex-rs/core/src/client.rs.

## get_incremental_items

[codex-rs/core/src/client.rs:330](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/client.rs#L330)

Read the prefix comparison logic for incremental transport state. Do not equate transport reuse with a provider prompt-cache hit.

Read the full local snapshot at ../sources/codex-rs/core/src/client.rs.
