# Lesson 45: Evaluation statistics, calibration and controlled comparisons

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A few successful demonstrations are encouraging but do not establish reliable performance across your work.

## Why this layer follows

Adaptive learning and model comparisons both require careful interpretation of evidence.

## Under the hood

Define cases, target population, grading rubric and failure categories before running comparisons. Pair the same cases across settings when possible. Separate development tuning from held-out evaluation. Report uncertainty and effect size, and inspect failures rather than relying on one headline score. Repeated quiz exposure can inflate apparent mastery.

## Theory

Binomial intervals quantify sampling uncertainty under independent Bernoulli assumptions. Real agent cases can be clustered, correlated or subjectively graded. Calibration compares confidence with empirical frequency, while accuracy measures outcomes. Neither is established by eloquent explanations.

## Mathematical model

\hat p_W\pm r_W=\frac{\hat p+z^2/(2n)\pm z\sqrt{\hat p(1-\hat p)/n+z^2/(4n^2)}}{1+z^2/n}

- Choose a confidence level and corresponding z.
- Use successes k and trials n from a declared population.
- Interpret the interval under its assumptions; it is not the posterior probability that the fixed parameter lies inside this realized interval.

For x successes in 20 independent trials, compute the 95% Wilson lower bound using z=1.96. The small sample creates substantial uncertainty.

## Experiment

Design a 20-case effort comparison with a held-out subset. Compute an interval and identify a correlation that violates its simplest assumptions.

## Explain it back

Why is a paired comparison often more informative than comparing unrelated task sets?

Worked reasoning: Pairing controls case difficulty and permits analysis of within-case differences, though order effects and leakage still need management.

## Sources

- [GPT-6.1 Sol official model documentation](https://developers.openai.com/api/docs/models/gpt-6.1-sol)
- [Reasoning models: official API guide](https://developers.openai.com/api/docs/guides/reasoning)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)
- [Learning to reason with LLMs (OpenAI, 2024)](https://openai.com/index/learning-to-reason-with-llms/)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
