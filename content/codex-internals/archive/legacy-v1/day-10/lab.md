# Day 10 lab — Prompt caching and latency attribution

## Prediction

Can a faster second run prove a prompt-cache hit?

## Procedure

1. Compute the toy expectation at hit fractions 0, 0.5 and 0.75.
2. List at least five non-cache sources of latency variation.
3. Design paired trials with declared first-token and total-duration metrics.
4. Inspect the client’s incremental-prefix logic separately from cache documentation.

## Expected reasoning

An observed improvement supports a latency statement; attribution requires additional evidence.

## Extension

Add queueing delay correlated with misses and show why the simple mixture can mislead if its conditional means are estimated poorly.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
