# Day 35 lab — Weights, in-context learning and retrieval are different memory channels

## Prediction

If a prompt teaches a new fictional label, has the deployed model necessarily been retrained?

## Procedure

1. Construct an in-context fictional mapping without any training call.
2. Run the synthetic retrieval ranking test.
3. Draw three separate arrows for training, retrieval and inference input.
4. Explain a stale-document failure in a current-data task.

## Expected reasoning

Conditional adaptation and retrieval can change outputs without changing weights; each channel has distinct persistence and evidence limits.

## Extension

Design a test separating retrieval failure from failure to use a correctly retrieved document.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
