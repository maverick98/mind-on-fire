# Day 39 lab — RLHF, reward models and preference optimization

## Prediction

Can preference optimization improve style while leaving factual errors?

## Procedure

1. Derive the reference-regularized stationary policy.
2. Compute DPO loss for two scalar margins.
3. Run the monotonic-loss test.
4. Construct a reward-hacking counterexample with an independent correctness grader.

## Expected reasoning

A proxy can be optimized while desired external properties remain unsatisfied.

## Extension

Analyze support mismatch when the reference assigns zero probability to an outcome.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
