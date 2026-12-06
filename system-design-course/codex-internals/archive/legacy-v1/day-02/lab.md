# Day 2 lab — Rust ownership for runtime readers

## Prediction

Will cloning ThreadManager necessarily copy every conversation?

## Procedure

1. Inspect ThreadManagerState and each nested ownership type.
2. Trace one Arc::clone and identify the allocation it shares.
3. Write a small Rust or language-neutral ownership graph with two readers and one writer lock.
4. Locate an error-return path in registry dispatch and distinguish it from a panic.

## Expected reasoning

Shared handles retain access to common state; independent deep copies require an explicit cloning design.

## Extension

Draw a strong-reference cycle and replace one edge with a weak reference. Explain the effect on shutdown.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
