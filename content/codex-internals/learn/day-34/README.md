# Lesson 34: Speculative decoding: faster generation with correction

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A serving system can use cheap draft predictions and a stronger verifier to reduce sequential target-model work.

## Why this layer follows

Speculation illustrates how a different execution schedule can preserve a target sampling distribution when corrected properly.

## Under the hood

A draft proposes tokens. The target model evaluates them, and an acceptance rule compares target and draft probabilities. Rejected proposals require sampling from a residual distribution. Accepting every plausible draft without correction changes the output distribution. Actual speed depends on acceptance, draft overhead and hardware execution.

## Theory

For a sampled draft token, exact speculative sampling uses min(1,p/q) where defined. Residual probability is proportional to the positive part of p−q. The proof balances accepted draft mass with corrected residual mass to recover the target distribution.

## Mathematical model

a(x)=\min(1,p(x)/q(x)),\qquad r(x)\propto[p(x)-q(x)]_+

- Accepted draft mass is q(x)a(x)=min(p(x),q(x)).
- The missing target mass is p−min(p,q)=[p−q]₊.
- Normalize the residual after rejection; support and zero-probability cases need explicit handling.

For one token with q=0.6 and p=x/10, acceptance is min(1,(x/10)/0.6). This is a one-token calculation, not overall throughput.

## Experiment

Prove the two-outcome mass balance for p=[0.7,0.3], q=[0.4,0.6]. List costs absent from the acceptance formula.

## Explain it back

Why can a high acceptance rate still fail to improve latency?

Worked reasoning: Draft generation, synchronization or target verification overhead can exceed the saved sequential work. Measure end-to-end performance.

## Sources

- [Fast Inference from Transformers via Speculative Decoding (Leviathan et al., 2023)](https://arxiv.org/abs/2211.17192)
- [FlashAttention (Dao et al., 2022)](https://arxiv.org/abs/2205.14135)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
