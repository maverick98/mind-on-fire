# Lesson 28: Scaling, compute allocation and training systems

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A larger model is not the only way to spend training compute. Data volume and system efficiency also matter.

## Why this layer follows

Scaling results are empirical allocation guidance, not a universal law saying that parameter count alone determines intelligence.

## Under the hood

Training work depends on parameters, tokens, architecture and implementation. Data, tensor and pipeline parallelism distribute different dimensions of work. Communication, activation checkpointing and optimizer sharding trade compute, memory and bandwidth. Published scaling fits apply within their experimental regimes.

## Theory

An illustrative loss fit E+A/N^α+B/D^β under compute constraint ND=C has an optimum balancing marginal benefits. Substitute D=C/N and differentiate to solve the allocation. Constants and exponents must be estimated; they are not private GPT facts.

## Mathematical model

L(N)=E+AN^{-\alpha}+B(N/C)^\beta

- Set dL/dN=−αAN^(−α−1)+βBC^(−β)N^(β−1)=0.
- Rearrange to N^(α+β)=(αA/(βB))C^β.
- Then D=C/N. This simplified fit omits architecture and system overhead.

Under the toy constraint ND=4096, choosing N=x gives D=4096/x. This allocation identity alone does not identify an optimum.

## Experiment

Derive the optimum for α=β and A=B, then list system costs absent from ND=C.

## Explain it back

Why can doubling accelerators fail to halve wall-clock training time?

Worked reasoning: Communication, serial work, pipeline bubbles, imbalance and data input can limit scaling. Separate algorithmic FLOPs from achieved throughput.

## Sources

- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Scaling Laws for Neural Language Models (Kaplan et al., 2020)](https://arxiv.org/abs/2001.08361)
- [Training Compute-Optimal Large Language Models (Hoffmann et al., 2022)](https://arxiv.org/abs/2203.15556)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)
- [Improving Language Understanding by Generative Pre-Training (Radford et al., 2018)](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf)
- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)
- [Efficient Memory Management for LLM Serving with PagedAttention (Kwon et al., 2023)](https://arxiv.org/abs/2309.06180)
- [GQA: Training Generalized Multi-Query Transformer Models (Ainslie et al., 2023)](https://arxiv.org/abs/2305.13245)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
