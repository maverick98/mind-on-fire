# Day 32 lab — Causal self-attention: matrices, masks and gradients

## Prediction

Can changing a future value vector alter an earlier causal output?

## Procedure

1. Read attention and its future-value invariance test.
2. Compute scores and row weights for the three-vector fixture.
3. Compare causal and unmasked output at the first position.
4. Derive the softmax Jacobian and check row-sum invariance.

## Expected reasoning

The causal output cannot depend on masked future values; removing the mask changes that contract.

## Extension

Derive gradients with respect to Q and K for one head and compare a small finite-difference calculation.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
