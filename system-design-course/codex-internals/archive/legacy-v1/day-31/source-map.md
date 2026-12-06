# Day 31: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## embed

[examples/model-lab.mjs:5](../sources/view/modelLab.html#L5)

Inspect token lookup and copying. It illustrates tensor shape and index validity only; it is not a GPT tokenizer or pretrained embedding.

Read the full local snapshot at ../examples/model-lab.mjs.

## ModelClient

[codex-rs/core/src/client.rs:84](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/client.rs#L84)

The harness calls a model interface; this client object does not contain the hosted model weights.

Read the full local snapshot at ../sources/codex-rs/core/src/client.rs.
