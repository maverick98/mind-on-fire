# Lesson 18: Decoder blocks, residual streams and gradients

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Contextual features pass through many layers before producing output scores.

## Why this layer follows

Attention alone is not a complete transformer. Residual paths, normalization and nonlinear feature transformations determine the block computation.

## Under the hood

An illustrative pre-normalized decoder block adds attention output to a residual stream, then adds a feed-forward transformation of a normalized state. Modern variants differ. Layer shapes, normalization choices, gated MLPs and biases must be checked for the specific published architecture; they cannot be inferred from a GPT model name.

## Theory

A residual map y=x+f(x) has Jacobian I+Jf. This identity path changes gradient propagation but does not guarantee stable training. A dense d→4d→d MLP has 8d² matrix weights when biases are excluded. Compute and parameter accounting require precise architectural assumptions.

## Mathematical model

h'=h+Attn(Norm(h)),\quad h''=h'+MLP(Norm(h')),\quad J_{x+f(x)}=I+J_f

- Differentiate the identity and nonlinear paths separately.
- The sum preserves a direct gradient route.
- Do not conclude that every eigenvalue or gradient magnitude is well-conditioned.

Let d=64x in the toy MLP. Its matrices contain 8(64x)² weights, reported in millions. At x=4, d=256 and the count is 0.524288 million.

## Experiment

Derive a scalar residual gradient and count a small MLP’s parameters. State what changes for a gated block.

## Explain it back

Why is 8d² not a universal formula for every GPT feed-forward block?

Worked reasoning: Gating, hidden width, biases, parameter sharing and architecture variants change the count. The formula is for the declared two-matrix dense example.

## Sources

- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)
- [RoFormer: Enhanced Transformer with Rotary Position Embedding (Su et al.)](https://arxiv.org/abs/2104.09864)
- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [GQA: Training Generalized Multi-Query Transformer Models (Ainslie et al., 2023)](https://arxiv.org/abs/2305.13245)
- [Improving Language Understanding by Generative Pre-Training (Radford et al., 2018)](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Training Compute-Optimal Large Language Models (Hoffmann et al., 2022)](https://arxiv.org/abs/2203.15556)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
