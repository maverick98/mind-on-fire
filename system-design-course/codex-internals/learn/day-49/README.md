# Lesson 49: Deployment, SLOs and operational reliability

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A production agent service must remain useful under load, failures, changing data and operational constraints.

## Why this layer follows

A correct toy model and a successful demo are not a complete deployed system.

## Under the hood

Define service-level indicators for task success, latency and availability. Containerization packages software; orchestration schedules and restarts it but does not automatically make GPU serving efficient. Health checks, rollouts, resource requests, secrets, tracing and rollback plans solve different problems. Data retention and access policy must match the deployed surface.

## Theory

For a simple queue, utilization grows with arrival rate relative to service rate. Near saturation, latency can rise sharply under common queueing assumptions. Multi-stage agent requests and variable generation lengths violate simplistic constant-service models, so use the toy queue to form hypotheses, then measure.

## Mathematical model

\rho=\lambda/\mu,\qquad W=1/(\mu-\lambda)\quad(M/M/1,\lambda<\mu)

- Assume Poisson arrivals, exponential service and one server.
- Stability requires λ<μ.
- The mean time in system diverges as arrival rate approaches service rate; other workloads need other models.

With service rate μ=10 requests/s and arrival rate λ=x requests/s, mean time in system is 1/(10−x) seconds under M/M/1 assumptions.

## Experiment

Draft a conceptual serving deployment with resource limits, readiness checks, quality evaluation and rollback triggers. Do not deploy anything.

## Explain it back

What should a rollout plan measure besides process health?

Worked reasoning: Task quality, tail latency, cost, permission behavior, data correctness and failure rates against the previous version, with rollback criteria.

## Sources

- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)
- [Efficient Memory Management for LLM Serving with PagedAttention (Kwon et al., 2023)](https://arxiv.org/abs/2309.06180)
- [GQA: Training Generalized Multi-Query Transformer Models (Ainslie et al., 2023)](https://arxiv.org/abs/2305.13245)
- [Data controls in the OpenAI platform](https://developers.openai.com/api/docs/guides/your-data)
- [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance)
- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
