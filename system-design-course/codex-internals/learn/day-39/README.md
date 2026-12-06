# Lesson 39: Images, screenshots and multimodal representations

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

You can attach a screenshot of Settings or a diagram and ask about visible elements.

## Why this layer follows

Visual input supplies evidence beyond text, but it still has resolution, extraction and interpretation limits.

## Under the hood

Published vision-language systems can encode images into patch features or other visual representations and combine them with language computation. Architectures vary. OCR-like text recognition, spatial reasoning and diagram interpretation are different abilities. A screenshot reveals visible pixels, not hidden state, permissions or off-screen controls.

## Theory

An illustrative patch encoder divides an image into fixed-size regions, then projects each patch to features. Patch count affects representation size but is not a universal billing or token formula for current OpenAI models. Resolution changes can remove small labels or inflate processing cost.

## Mathematical model

N_{patch}=\lceil H/P\rceil\lceil W/P\rceil

- H and W are image dimensions and P the square patch edge.
- Ceilings allow partial boundary patches in the declared toy scheme.
- Actual encoders can resize, crop, merge or use different layouts.

For a square x×x image and 16-pixel patches, count ceil(x/16)² patches. At x=128 there are 64.

## Experiment

Annotate a mock Settings screenshot. Separate direct observations, documented behavior and hypotheses about hidden application state.

## Explain it back

Why can enlarging a low-resolution screenshot fail to recover a tiny unreadable label?

Worked reasoning: Interpolation adds pixels, not the original information lost during capture. Obtain a higher-resolution source or the exact text.

## Sources

- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401)
- [Lost in the Middle (Liu et al., 2023)](https://arxiv.org/abs/2307.03172)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)
- [Reasoning models: official API guide](https://developers.openai.com/api/docs/guides/reasoning)
- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)
- [Improving Language Understanding by Generative Pre-Training (Radford et al., 2018)](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf)
- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
