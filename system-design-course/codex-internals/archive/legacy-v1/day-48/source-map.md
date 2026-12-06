# Day 48: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## deployment

[examples/model-lab.mjs:40](../sources/view/modelLab.html#L40)

Place every service and tool boundary explicitly before assigning an authorization or data claim.

Read the full local snapshot at ../examples/model-lab.mjs.

## transform

[codex-rs/core/src/sandboxing/mod.rs:96](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/sandboxing/mod.rs#L96)

Compare model-visible instructions with concrete execution setup; then follow the actual platform/backend for enforcement claims.

Read the full local snapshot at ../sources/codex-rs/core/src/sandboxing/mod.rs.
