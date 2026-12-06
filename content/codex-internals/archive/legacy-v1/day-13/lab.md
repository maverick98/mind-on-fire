# Day 13 lab — Patches, preconditions and workspace mutation

## Prediction

Is applying the same change twice guaranteed to be harmless?

## Procedure

1. Create paper fixtures for replacement, append and multi-file mutation.
2. Specify preconditions for each fixture.
3. Trace the source’s error paths and write order.
4. Design a bounded fixture that would distinguish all-or-nothing from partial application.

## Expected reasoning

Atomicity, idempotence and semantic correctness are independent properties requiring evidence.

## Extension

Design an idempotent “ensure setting equals 42” operation and compare it with an unguarded append.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
