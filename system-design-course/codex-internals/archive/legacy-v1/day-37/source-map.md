# Day 37: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## trainBigram

[examples/model-lab.mjs:22](../sources/view/modelLab.html#L22)

Follow a genuine loss/gradient/update loop on a small categorical transition table. It intentionally omits transformer backprop and distributed execution.

Read the full local snapshot at ../examples/model-lab.mjs.

## ContextManager

[codex-rs/core/src/context_manager/history.rs:21](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/context_manager/history.rs#L21)

History changes during interaction are not optimizer moment updates.

Read the full local snapshot at ../sources/codex-rs/core/src/context_manager/history.rs.
