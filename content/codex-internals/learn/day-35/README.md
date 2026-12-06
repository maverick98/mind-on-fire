# Lesson 35: Compression: quantization, pruning and factorization

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A model can need less storage after compression, but weight size alone does not determine total inference memory or speed.

## Why this layer follows

The compression diagram you shared combines techniques with different mathematical and hardware effects.

## Under the hood

Quantization stores approximate low-bit values plus scales or other metadata. Pruning removes selected connections or structures; sparse speedups require compatible kernels. Low-rank factorization approximates a matrix with smaller factors. Distillation trains a student using teacher signals. Weight sharing reuses parameters. Each technique needs quality and deployment evaluation.

## Theory

Uniform affine quantization maps values to a discrete grid and reconstructs approximations. Truncated SVD is optimal under standard rank-constrained unitarily invariant norm objectives, but replacing a model matrix can affect downstream behavior. Unstructured zeros in a dense tensor do not automatically reduce execution time.

## Mathematical model

q=clip(round(w/s)+z),\quad\hat w=s(q-z),\qquad W\approx U_r\Sigma_rV_r^T

- s sets the quantization grid spacing and z the offset.
- Rounding/clipping introduce error; calibration must consider the actual distribution.
- Rank-r factors reduce storage only when factor sizes and metadata are favorable.

Seven billion weights at x bits require 0.875x decimal GB for raw weights. KV, activations, scales and runtime overhead are excluded.

## Experiment

Quantize a small vector, reconstruct it and measure error. Compare low-rank replacement with a retained-base LoRA update.

## Explain it back

Why is LoRA not automatically the same as replacing W by a truncated rank-r approximation?

Worked reasoning: LoRA usually retains W and adds a trainable low-rank update. Compression factorization replaces or approximates the base operator. Their storage and training roles differ.

## Sources

- [Fast Inference from Transformers via Speculative Decoding (Leviathan et al., 2023)](https://arxiv.org/abs/2211.17192)
- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)
- [LoRA original paper](https://arxiv.org/abs/2106.09685)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
