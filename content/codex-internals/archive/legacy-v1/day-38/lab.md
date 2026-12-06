# Day 38 lab — Supervised instruction and tool-use fine-tuning

## Prediction

Does zero direct loss on a prompt token mean it cannot influence training?

## Procedure

1. Write a four-token input/target example with a loss mask.
2. Compute the masked sum of cross-entropies.
3. Explain indirect shared-parameter gradients and conditioning.
4. Trace a valid-format but wrong-file tool call through runtime validation.

## Expected reasoning

Training format competence and execution authority remain different layers.

## Extension

Design an evaluation separating JSON validity, argument relevance and task outcome.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
