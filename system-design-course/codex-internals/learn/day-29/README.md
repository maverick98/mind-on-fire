# Lesson 29: Instruction tuning, preferences and DPO

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A deployed assistant is trained to follow requests and produce useful structured responses, not just continue arbitrary text.

## Why this layer follows

Pretraining, supervised instruction tuning and preference optimization solve related but different objectives.

## Under the hood

SFT learns from demonstrations, including properly formatted tool interactions. Preference learning compares candidate responses under a rubric. A reward model can learn rankings; a policy can be optimized with reference regularization. DPO directly trains a preference margin relative to a reference policy. Preference labels can be noisy or misaligned with correctness.

## Theory

The DPO margin compares chosen/rejected log-probability ratios under the trainable and reference policies. Logistic loss encourages a positive scaled margin. The objective is not a universal truth function and does not by itself enforce execution permissions.

## Mathematical model

m=\beta\left[\log\frac{\pi_\theta(y_w|x)}{\pi_{ref}(y_w|x)}-\log\frac{\pi_\theta(y_l|x)}{\pi_{ref}(y_l|x)}\right],\quad L=-\log\sigma(m)

- Construct relative log ratios for preferred and rejected outputs.
- Scale their difference by β.
- Since dL/dm=σ(m)−1, increasing a small margin lowers the loss.

With scaled margin m=x/10, the logistic loss is log(1+exp(−x/10)). At x=0, it is ln2.

## Experiment

Calculate a two-response DPO margin from four log probabilities. Then design a preference example where stylistic appeal conflicts with correctness.

## Explain it back

Why include a reference policy in a preference objective?

Worked reasoning: It anchors relative behavior and regularization rather than rewarding arbitrary probability shifts without reference. State the exact objective before interpreting β.

## Sources

- [Training language models to follow instructions with human feedback (Ouyang et al., 2022)](https://arxiv.org/abs/2203.02155)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)
- [Direct Preference Optimization (Rafailov et al., 2023)](https://arxiv.org/abs/2305.18290)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
