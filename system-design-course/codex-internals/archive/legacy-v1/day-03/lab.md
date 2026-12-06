# Day 3 lab — Async execution, channels and backpressure

## Prediction

What happens to producers if a bounded writer queue fills?

## Procedure

1. Locate the recorder channel capacity and send call.
2. Compute backlog for K=20, arrivals=7 and service=4 over ten ticks.
3. Compare blocking, dropping-newest and dropping-oldest semantics using a small table.
4. Trace cancellation during a lock wait in the parallel tool runtime.

## Expected reasoning

Capacity is a resource bound; waiting propagates pressure upstream. Cancellation safety needs the exact point of observation.

## Extension

Derive the time to fill the queue for constant rates and test fractional-rate approximations against a discrete simulation.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
