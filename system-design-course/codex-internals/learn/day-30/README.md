# Lesson 30: Reasoning training, RL and inference-time verification

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A reasoning-capable model may spend more computation before answering, but visible explanations do not reveal its complete internal computation.

## Why this layer follows

Training a reasoning policy, sampling more candidates and verifying answers are separate mechanisms.

## Under the hood

Reinforcement learning can optimize policies using rewards for outcomes or other training signals. Verifiable tasks can supply an executable check, but reward hacking, incomplete specifications and distribution shifts remain. Inference-time search can generate candidates and choose among them; selection quality is crucial. The effort label does not disclose an exact search procedure.

## Theory

The score-function gradient weights log-policy gradients by reward. A baseline independent of the sampled action preserves the expected gradient while potentially reducing variance. Group-relative normalization is one published family of estimators; it is not evidence of a current proprietary training recipe.

## Mathematical model

\nabla_\theta J=\mathbb E[(R-b)\nabla_\theta\log\pi_\theta(y|x)]

- Differentiate expected reward using ∇π=π∇logπ.
- For an action-independent baseline, E[b∇logπ]=0 under standard conditions.
- Finite samples and imperfect rewards can still produce noisy or undesirable updates.

Let reward R=x/10, baseline b=0.5 and scalar score gradient 2. The sample contribution is 2(x/10−0.5). It can be negative.

## Experiment

Derive the zero-expectation baseline term and design a verifier that distinguishes output formatting from actual task correctness.

## Explain it back

Give a reward-hacking example for code generation.

Worked reasoning: A solution can overfit visible tests or exploit a weak checker without satisfying the intended specification. Use hidden cases and inspect the reward definition.

## Sources

- [Learning to reason with LLMs (OpenAI, 2024)](https://openai.com/index/learning-to-reason-with-llms/)
- [GPT-6.1 Sol official model documentation](https://developers.openai.com/api/docs/models/gpt-6.1-sol)
- [Reasoning models: official API guide](https://developers.openai.com/api/docs/guides/reasoning)
- [Training language models to follow instructions with human feedback (Ouyang et al., 2022)](https://arxiv.org/abs/2203.02155)
- [Direct Preference Optimization (Rafailov et al., 2023)](https://arxiv.org/abs/2305.18290)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
