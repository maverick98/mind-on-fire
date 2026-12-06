# Lesson 19: Positions, rotary embeddings and grouped-query heads

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Reordering code changes its meaning. The model therefore needs a way to represent position and order.

## Why this layer follows

Attention without positional information is insufficient to express all sequence-order distinctions. Head organization also affects inference memory.

## Under the hood

Rotary position embeddings rotate paired query/key coordinates by position-dependent angles. The dot-product identity exposes relative displacement. Grouped-query attention shares key/value heads across multiple query heads; it changes KV storage assumptions. These are published techniques, not confirmed private details of the model in your screenshot.

## Theory

Orthogonal rotations preserve norms and satisfy R(a)ᵀR(b)=R(b−a). The useful relative-position identity follows algebraically. Extending context length introduces frequency and generalization questions; the identity alone does not guarantee reliable extrapolation to arbitrary positions.

## Mathematical model

(R_m q)^T(R_n k)=q^T R_{n-m}k

- Use (Rmq)ᵀ=qᵀRmᵀ.
- Orthogonality gives Rmᵀ=R−m.
- Compose rotations to obtain relative angle n−m.

Rotate unit vector (1,0) by x degrees and dot it with (1,0). The result is cos(xπ/180); the norm remains one.

## Experiment

Verify the rotation identity numerically for two nontrivial vectors and compare KV counts for MHA, MQA and GQA assumptions.

## Explain it back

Does the rotary identity prove a model trained on short sequences can reason correctly at any length?

Worked reasoning: No. It is an algebraic identity, not an empirical generalization guarantee. Test the model and task at the target lengths.

## Sources

- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)
- [RoFormer: Enhanced Transformer with Rotary Position Embedding (Su et al.)](https://arxiv.org/abs/2104.09864)
- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [GQA: Training Generalized Multi-Query Transformer Models (Ainslie et al., 2023)](https://arxiv.org/abs/2305.13245)
- [Efficient Memory Management for LLM Serving with PagedAttention (Kwon et al., 2023)](https://arxiv.org/abs/2309.06180)
- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
