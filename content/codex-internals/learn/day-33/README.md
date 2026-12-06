# Lesson 33: GPU serving: rooflines, FlashAttention and paging

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Serving throughput and latency depend on memory traffic, batch composition and scheduling, not only advertised GPU FLOPs.

## Why this layer follows

You now know what inference computes. This lesson explains how implementation changes its resource cost.

## Under the hood

FlashAttention tiles exact attention computation to reduce high-bandwidth-memory traffic and materialization. Online softmax combines tile statistics stably. Paged KV management addresses allocation and fragmentation. Continuous batching schedules requests at different generation stages. These published mechanisms do not establish the private implementation of an OpenAI endpoint.

## Theory

The roofline bound compares peak compute with bandwidth times arithmetic intensity. Increasing arithmetic intensity helps only until compute becomes limiting. A serving scheduler also trades batch efficiency against queue delay and tail latency.

## Mathematical model

P_{achieved}\le\min(P_{peak},BW\cdot I)

- I is useful operations per byte moved at the chosen memory boundary.
- Bandwidth times I has units of operations per second.
- A bound is not a prediction of achieved performance; occupancy and overhead matter.

The toy roofline has peak 100 operation units/s and bandwidth 10 byte units/s. At intensity x operations/byte, the bound is min(100,10x).

## Experiment

Plot a roofline and mark memory-bound versus compute-bound regimes. Explain one fragmentation problem and one scheduling tradeoff.

## Explain it back

Why can a throughput-optimized batch policy worsen interactive experience?

Worked reasoning: Waiting for or maintaining larger batches can increase queue and tail latency. Evaluate the latency distribution as well as aggregate tokens/s.

## Sources

- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)
- [Efficient Memory Management for LLM Serving with PagedAttention (Kwon et al., 2023)](https://arxiv.org/abs/2309.06180)
- [GQA: Training Generalized Multi-Query Transformer Models (Ainslie et al., 2023)](https://arxiv.org/abs/2305.13245)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
