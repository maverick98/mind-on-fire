# Day 36: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## trainBigram

[examples/model-lab.mjs:22](../sources/view/modelLab.html#L22)

Inspect how repeated token transitions influence the toy objective. This is a tiny bigram learner, not a reconstruction of GPT pretraining.

Read the full local snapshot at ../examples/model-lab.mjs.

## ModelClient

[codex-rs/core/src/client.rs:84](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/client.rs#L84)

The runtime client uses an already-trained model service; it does not perform corpus construction on every request.

Read the full local snapshot at ../sources/codex-rs/core/src/client.rs.
