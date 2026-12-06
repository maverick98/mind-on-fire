# Lesson 20: Decoding: temperature, sampling and uncertainty

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Repeated answers can differ even when your request is similar. Generation policy influences which tokens are selected.

## Why this layer follows

The probability distribution and the rule that chooses from it are separate parts of inference.

## Under the hood

Temperature rescales logits before normalization. Greedy selection chooses a local maximum; stochastic sampling draws from a distribution, possibly transformed by top-k or nucleus constraints. Supported controls vary by model. An agent’s eventual behavior also depends on tool results and environment state, so token randomness is only one source of variation.

## Theory

For a fixed two-logit distribution, increasing positive temperature flattens probabilities and changes entropy. Entropy measures uncertainty over model alternatives; it is not calibrated uncertainty about whether a factual claim is correct. Deterministic selection can repeat a wrong answer consistently.

## Mathematical model

p_i(T)=\frac{e^{z_i/T}}{\sum_j e^{z_j/T}},\quad H(p)=-\sum_i p_i\log_2 p_i

- T is strictly positive in this formula.
- At low T the highest logit dominates for a unique maximum.
- For fixed finite logits, large T tends toward uniformity.

Use logits [2,0] and T=x/10. Compute binary Shannon entropy. At T=1, p≈0.8808 and H≈0.5271 bits.

## Experiment

Compute entropy at three temperatures and give a case where repeated deterministic output remains incorrect.

## Explain it back

Why must a sampling comparison control the tokenizer, prompt, tools and grading rubric?

Worked reasoning: Those factors can change the distribution or outcome independently of the sampling policy. Without controls, attribution is confounded.

## Sources

- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
