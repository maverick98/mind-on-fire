# Day 39: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## dpoLoss

[examples/model-lab.mjs:34](../sources/view/modelLab.html#L34)

Inspect the stable scalar logistic loss and its monotonic-margin test. This does not implement full policy training.

Read the full local snapshot at ../examples/model-lab.mjs.

## run_turn

[codex-rs/core/src/codex.rs:2545](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/codex.rs#L2545)

At deployment the harness uses the resulting policy through inference; it does not re-run RLHF per user turn.

Read the full local snapshot at ../sources/codex-rs/core/src/codex.rs.
