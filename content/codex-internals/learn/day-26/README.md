# Lesson 26: Training data: where model capabilities come from

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

The model can write code it has not read from your project, while it needs tools for the current contents of your files.

## Why this layer follows

Parametric capability comes from training; current project evidence comes through inference input. Their data lifecycles differ.

## Under the hood

A training pipeline collects permitted data, filters and deduplicates it, constructs mixtures, tokenizes examples and creates training/evaluation splits. Contamination can inflate benchmark results. Your current prompt being used for inference does not by itself establish a training update or a retention policy. Product-specific data controls require their own documentation.

## Theory

Training minimizes expected loss over a sampling distribution. Changing mixture weights changes which examples contribute gradients. Dataset size, unique information, quality and evaluation overlap are different quantities. A well-designed held-out test estimates generalization only for its population and sampling assumptions.

## Mathematical model

L(\theta)=\sum_j w_j\;\mathbb E_{x\sim D_j}[\ell(\theta;x)],\quad\sum_j w_j=1

- Choose nonnegative mixture weights.
- Each source distribution contributes an expected loss.
- Different weights can alter gradients even with identical total token count.

Two source losses are 2 and 4 nats/token. If source A has x% mixture weight, the fixed-model mixture loss is 4−2x/100. This is not the result after retraining.

## Experiment

Design a small code-data pipeline with split rules, deduplication and a contamination check. Separate user-project files from the training corpus.

## Explain it back

Why can exact duplicate evaluation examples in training inflate measured capability?

Worked reasoning: The model can exploit overlap rather than generalize to unseen examples. Deduplicate across splits and analyze near-duplicates and task leakage.

## Sources

- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Scaling Laws for Neural Language Models (Kaplan et al., 2020)](https://arxiv.org/abs/2001.08361)
- [Training Compute-Optimal Large Language Models (Hoffmann et al., 2022)](https://arxiv.org/abs/2203.15556)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)
- [Data controls in the OpenAI platform](https://developers.openai.com/api/docs/guides/your-data)
- [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance)
- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
