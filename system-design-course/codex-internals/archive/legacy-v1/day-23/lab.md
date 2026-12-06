# Day 23 lab — Critical paths, throughput and performance limits

## Prediction

Will doubling workers halve end-to-end completion time?

## Procedure

1. Compute the Amdahl bound for f=0.8 and N=1,4,16.
2. Draw a read→patch→test chain with two independent read branches.
3. Calculate work and critical-path bounds.
4. Propose one optimization and a measurement that could falsify it.

## Expected reasoning

Dependency and serial fractions bound gains; concurrency can worsen tail latency under contention.

## Extension

Add a per-worker coordination term and determine when more workers stop helping.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
