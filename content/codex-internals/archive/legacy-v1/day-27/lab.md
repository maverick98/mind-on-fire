# Day 27 lab — Add context projections and durable records

## Prediction

Will a suffix projection retain an early task constraint?

## Procedure

1. Inspect projectContext in examples/harness.mjs.
2. Construct twelve events with a decisive first event and use cap=8.
3. Run the save/load and context-bound tests.
4. Write a facts-preserving alternative and define its failure mode.

## Expected reasoning

Round-trip persistence and sufficient task context are different properties.

## Extension

Add a task-relative distortion metric to compare two projection strategies.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
