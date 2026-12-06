# Lesson 32: Prefill, decoding and the KV cache

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A long input can delay the first output token; a long answer continues consuming computation after it starts streaming.

## Why this layer follows

The two phases of autoregressive inference have different computational and memory characteristics.

## Under the hood

Prefill processes the available prefix and creates intermediate key/value states. Autoregressive decoding extends the sequence and can reuse earlier keys/values. A KV cache avoids recomputing those projections for the prefix, but each new query still attends to relevant cached positions. Prompt caching and KV caching describe related but different levels of reuse and accounting.

## Theory

For B sequences, L layers, T cached positions, hKV heads, head width d and b bytes per scalar, keys plus values require 2BLThKVdb bytes under a simple uniform layout. Padding, allocation, quantization and sharing can change physical usage.

## Mathematical model

M_{KV}=2BLTh_{KV}d_{head}b

- The factor two counts keys and values.
- Multiply storage per position by positions, layers and sequences.
- Use KV heads rather than query heads when they differ.

Set B=1,L=16,T=1024x,hKV=4,d=64,b=2. The logical KV size is 16x MiB. At x=8 it is 128 MiB.

## Experiment

Verify full versus incremental causal attention outputs on a tiny fixture. Calculate KV memory for MHA and GQA under explicit assumptions.

## Explain it back

Why can a larger context window reduce concurrency on a fixed-memory server?

Worked reasoning: More active KV state per sequence consumes memory, potentially leaving room for fewer concurrent sequences. The exact limit depends on allocation and model state.

## Sources

- [GQA: Training Generalized Multi-Query Transformer Models (Ainslie et al., 2023)](https://arxiv.org/abs/2305.13245)
- [Efficient Memory Management for LLM Serving with PagedAttention (Kwon et al., 2023)](https://arxiv.org/abs/2309.06180)
- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
