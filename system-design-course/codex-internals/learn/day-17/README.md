# Lesson 17: Causal self-attention: routing information between tokens

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A later generated token can use earlier code and instructions. It cannot use an ungenerated future token as input.

## Why this layer follows

Attention supplies a concrete mechanism for contextual information mixing. The causal mask encodes which positions are available.

## Under the hood

Queries, keys and values are projections of token states. Scaled query-key dot products produce compatibility scores. A causal mask excludes future keys; row-wise softmax forms weights over legal positions. Multiplying by values produces a weighted representation. Heads can use different projections.

## Theory

For one head, Q and K have n×dₖ shape, scores n×n, and V n×dᵥ. Scaling by √dₖ controls score magnitude under a simple variance assumption. Attention weights describe this operation’s mixture; they are not a complete causal explanation of the final answer.

## Mathematical model

A=\operatorname{softmax}\left(\frac{QK^T}{\sqrt{d_k}}+M\right),\qquad O=AV

- Set Mᵢⱼ=−∞ for j>i in a causal sequence.
- Softmax assigns those entries zero mass.
- At row i, legal weights sum to one and mix only value rows at or before i.

For x positions including self-attention, legal query/key pairs total 1+…+x=x(x+1)/2. At x=8 there are 36.

## Experiment

Calculate a three-position causal attention matrix by hand, then compare it with the executable attention function and cache-equivalence checks.

## Explain it back

Compute the two-value output for equal legal scores and values [2,0] and [0,4].

Worked reasoning: Equal scores give weights [1/2,1/2]; the output is [1,2]. State the value dimensions explicitly.

## Sources

- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)
- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
