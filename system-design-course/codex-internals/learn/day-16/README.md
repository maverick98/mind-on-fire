# Lesson 16: Next-token probability, logits and likelihood

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

The answer appears incrementally. At each generation step the model assigns scores to possible next tokens.

## Why this layer follows

Understanding probability is necessary before attention, decoding and training losses can be connected coherently.

## Under the hood

A vocabulary projection produces logits, which softmax converts into a normalized distribution. A selected next token extends the prefix. The next conditional distribution can then differ. Sequence probability factors into conditionals, but high linguistic likelihood is different from satisfying a program specification.

## Theory

Softmax is invariant to a constant shift of all logits. Subtracting the largest logit before exponentiation improves numerical stability. Negative log likelihood turns a product of conditional probabilities into a sum; the resulting loss is an optimization objective, not a universal truth detector.

## Mathematical model

p_i=\frac{e^{z_i-m}}{\sum_j e^{z_j-m}},\quad -\log p(t_{1:n})=-\sum_i\log p(t_i\mid t_{<i})

- Choose m=maxⱼzⱼ to avoid unnecessarily large exponentials.
- The factor e⁻ᵐ cancels between numerator and denominator.
- Apply the logarithm product rule to obtain the sequence loss.

For two logits [x/10,0], the first token has probability 1/(1+exp(−x/10)). At x=0 it is 0.5.

## Experiment

Compute stable softmax for [1001,1000]. Derive the probability ratio and compare token likelihood with an external correctness test.

## Explain it back

Why can greedy token choices fail to maximize whole-sequence probability?

Worked reasoning: Choose A=.6 versus B=.4, then best continuations .5 after A and .99 after B. Greedy gives .30; the alternative gives .396.

## Sources

- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
