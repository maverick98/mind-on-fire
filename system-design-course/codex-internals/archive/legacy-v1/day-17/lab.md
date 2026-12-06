# Day 17 lab — Event causality and client projections

## Prediction

Can two independent tool completions appear in either order?

## Procedure

1. Draw a dependency graph before writing an event list.
2. Enumerate legal orders for three events with one required predecessor edge.
3. Compare set-status and append-text reducers under duplicate application.
4. Mark which behavior is synthetic and which ordering is documented.

## Expected reasoning

Partial-order reasoning prevents inventing a global sequence that the interface does not guarantee.

## Extension

Design a reducer test that detects cross-item delta contamination.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
