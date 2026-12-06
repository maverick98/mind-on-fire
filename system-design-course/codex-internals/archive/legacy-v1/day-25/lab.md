# Day 25 lab — Multi-agent coordination and shared-state costs

## Prediction

Can two workers editing different files still conflict?

## Procedure

1. Design a two-worker change to a shared API.
2. Draw the dependency graph and context supplied to each worker.
3. Inspect lifecycle methods in AgentControl.
4. Compute the toy runtime as worker count grows.

## Expected reasoning

Contract dependencies can create interference even without text-level merge conflicts.

## Extension

Define a stopping rule for adding workers based on latency, total tokens/work and integrated correctness.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
