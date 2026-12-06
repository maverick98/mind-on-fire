# Day 37 lab — Backpropagation, optimization and training state

## Prediction

Does saving a prompt transcript allow resuming a distributed training optimizer?

## Procedure

1. Run the model-lab gradient and decreasing-loss tests.
2. Distinguish weights, gradients, moments and activations in a table.
3. Compute the simplified storage estimate stated in the simulation.
4. Describe additional state needed for reproducible training resume.

## Expected reasoning

Training is a parameter/state update process; conversation persistence records a different kind of state.

## Extension

Implement Adam for the bigram table and compare convergence with SGD under a declared budget.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
