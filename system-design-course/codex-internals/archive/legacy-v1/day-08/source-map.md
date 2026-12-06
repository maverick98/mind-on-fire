# Day 8: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## for_prompt

[codex-rs/core/src/context_manager/history.rs:72](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/context_manager/history.rs#L72)

Inspect normalization and the handling of non-prompt items. Compare it directly with raw_items.

Read the full local snapshot at ../sources/codex-rs/core/src/context_manager/history.rs.

## normalize_history

[codex-rs/core/src/context_manager/history.rs:245](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/context_manager/history.rs#L245)

Trace the two normalization helpers. Their purpose is structural consistency, not an oracle for task relevance.

Read the full local snapshot at ../sources/codex-rs/core/src/context_manager/history.rs.
