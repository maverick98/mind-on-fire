# Day 33 lab — Decoder blocks, residual streams, positions and heads

## Prediction

Does a low attention weight prove a token has no influence on final output?

## Procedure

1. Draw all paths through the illustrative residual block.
2. Run the rotation preservation test.
3. Derive the relative-angle identity.
4. Compute MLP parameters for width d and hidden width 4d, excluding biases.

## Expected reasoning

Residual and downstream paths make a single attention coefficient insufficient as a total influence measure.

## Extension

Compare pre-norm and post-norm Jacobians without claiming either guarantees stable training.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
