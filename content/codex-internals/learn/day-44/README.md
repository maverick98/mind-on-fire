# Lesson 44: Observability: traces, latency and critical paths

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

“The task took a minute” combines model latency, queueing, tools, retries and user waits.

## Why this layer follows

You cannot optimize or diagnose a system from one aggregate duration.

## Under the hood

Instrument spans for input preparation, inference, tool dispatch, process execution and result handling. Correlate IDs across boundaries. Logs explain local events; metrics summarize populations; traces preserve causal structure. Avoid recording sensitive content unnecessarily. Define what starts and stops each timer.

## Theory

The critical path determines elapsed time for a dependency graph, while total work determines resource consumption. Percentiles describe a latency distribution; averages hide tails. A change that improves throughput may worsen p95 latency under a different load.

## Mathematical model

T_{elapsed}=\max_{path\in G}\sum_{v\in path}t_v

- Assume a DAG of completed stages and ignore resource contention for this first model.
- Sum durations along each dependency path.
- Take the longest path; do not sum independent overlapping branches.

Using a 25% serial fraction, x ideal workers give 1/(0.25+0.75/x) speedup. This is a limit illustration, not measured Codex performance.

## Experiment

Design a trace for read→patch→test with parallel reads. Calculate work and span and identify one useful optimization.

## Explain it back

Why should a latency benchmark report request distribution and concurrency?

Worked reasoning: Input/output lengths, tool behavior and arrival load affect service and queueing. A percentile without workload context is hard to compare.

## Sources

- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)
- [Efficient Memory Management for LLM Serving with PagedAttention (Kwon et al., 2023)](https://arxiv.org/abs/2309.06180)
- [GQA: Training Generalized Multi-Query Transformer Models (Ainslie et al., 2023)](https://arxiv.org/abs/2305.13245)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
