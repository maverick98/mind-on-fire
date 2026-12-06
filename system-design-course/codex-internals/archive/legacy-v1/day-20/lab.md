# Day 20 lab — Interruption, cancellation and uncertain outcomes

## Prediction

If a caller sees cancellation, can a write already have committed?

## Procedure

1. Draw both cancel-before-commit and commit-before-cancel timelines.
2. Read the select branches and interruption path.
3. Define a retry policy for an increment operation.
4. Identify what evidence resolves an uncertain outcome.

## Expected reasoning

Cancellation and rollback are different contracts. A client-visible interruption need not imply absence of effect.

## Extension

Compare idempotent set(value) with non-idempotent increment() under lost responses.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
