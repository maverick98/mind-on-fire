# Lesson 40: Specialization: LoRA, distillation and small models

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A specialized model can outperform a generic workflow on a narrow task, but adaptation and deployment tradeoffs must be measured.

## Why this layer follows

This connects your domain-specific-model books with the training and compression mechanisms already established.

## Under the hood

LoRA retains a base matrix and learns a low-rank update. Distillation transfers selected teacher behavior to a student through targets or other signals. Retrieval adds external evidence without necessarily changing weights. Choose among these based on missing knowledge, desired behavior, available data and execution constraints.

## Theory

For W with dimensions dout×din, a rank-r update BA adds r(din+dout) trainable matrix parameters. This is fewer than dout·din when r is sufficiently small, but base storage remains unless weights are merged or otherwise transformed. Student quality depends on the teacher/data/task distribution.

## Mathematical model

W'=W+\frac{\alpha}{r}BA,\quad A\in\mathbb R^{r\times d_{in}},\ B\in\mathbb R^{d_{out}\times r}

- Matrix multiplication produces an update of the same shape as W.
- Trainable update count is r(din+dout).
- For a square d matrix, the parameter fraction is 2r/d; that is not automatically total serving-memory reduction.

For d=4096 and rank x, LoRA update parameters are fraction 2x/4096 of base matrix parameters. Report that fraction as a percentage.

## Experiment

Compare retrieval, LoRA and distillation for changing API documentation. Calculate trainable parameters and define a held-out evaluation.

## Explain it back

When might retrieval be preferable to a weight update?

Worked reasoning: When the need is fresh, attributable, access-controlled factual evidence rather than a durable behavioral adaptation. Evaluate latency and evidence use as well.

## Sources

- [Training language models to follow instructions with human feedback (Ouyang et al., 2022)](https://arxiv.org/abs/2203.02155)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)
- [Direct Preference Optimization (Rafailov et al., 2023)](https://arxiv.org/abs/2305.18290)
- [Fast Inference from Transformers via Speculative Decoding (Leviathan et al., 2023)](https://arxiv.org/abs/2211.17192)
- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)
- [LoRA original paper](https://arxiv.org/abs/2106.09685)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
