# Day 7 lab — Inference, sampling and streamed structure

## Prediction

Would a lower temperature fix a wrong working directory?

## Procedure

1. Compute probabilities for logits [2,0] at T=0.5, 1 and 2.
2. Split a JSON argument object at three awkward byte boundaries.
3. Explain which prefixes can be parsed and why parseability alone is not completion.
4. Locate ModelClientSession and the route-building code.

## Expected reasoning

Decoding changes output probabilities; an environment-construction bug needs an execution-side fix.

## Extension

Derive dH/dT for a fixed finite logit vector and discuss what it fails to imply about semantic correctness.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
