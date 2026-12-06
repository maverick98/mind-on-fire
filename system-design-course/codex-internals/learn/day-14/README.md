# Lesson 14: Tokens and BPE: text becomes discrete symbols

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A short word, a long identifier and a Unicode symbol can consume different token counts.

## Why this layer follows

Tokenization links your visible prompt to the numerical sequence consumed by the model and makes context budgets concrete.

## Under the hood

A tokenizer maps text to discrete IDs using a vocabulary and normalization/byte conventions. BPE-style training repeatedly merges selected frequent adjacent units. The deployed tokenizer’s rules are fixed for ordinary inference. A token ID is an index, not a semantic vector or a character count.

## Theory

For a tiny corpus, count adjacent-pair occurrences, choose a merge according to a specified policy, replace non-overlapping occurrences, then recount. Tie-breaking and boundary markers must be explicit. A tiny demonstration teaches the algorithm; it is not an exact implementation of a current GPT tokenizer.

## Mathematical model

encode:text\rightarrow(t_1,\ldots,t_n),\quad t_i\in\{0,\ldots,V-1\}

- V is the fixed vocabulary size.
- n depends on the input and tokenizer.
- A valid round trip depends on tokenizer conventions; do not assume one token equals one character.

Our fixture encodes each record into exactly four tokens. x records cost 4x tokens. This fixed ratio is not a language-wide estimate.

## Experiment

Hand-tokenize a small corpus with an explicit merge table. Compare token count with character count and document the distinction.

## Explain it back

Perform one BPE merge for tokens [a,b,a,b,c] when (a,b) is selected.

Worked reasoning: Replace the two non-overlapping a,b pairs to obtain [ab,ab,c]. Recompute counts before choosing another pair.

## Sources

- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)
- [Improving Language Understanding by Generative Pre-Training (Radford et al., 2018)](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf)
- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
