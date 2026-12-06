# Day 26 lab — Build a minimal deterministic agent harness

## Prediction

Does budget exhaustion mean a task succeeded?

## Procedure

1. Run node examples/harness.mjs from the course root.
2. Run node --test examples/harness.test.mjs.
3. Inspect the recorded events and match each result to its call.
4. Modify the adapter to never emit final and inspect the budget outcome.

## Expected reasoning

The educational loop makes termination reasons explicit. Passing its tests establishes only its declared toy invariants.

## Extension

Add a new read-only in-memory tool with a schema, error case and meaningful test.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
