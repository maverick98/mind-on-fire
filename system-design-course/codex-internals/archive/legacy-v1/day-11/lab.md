# Day 11 lab — Tool contracts, validation and dispatch

## Prediction

What happens if a generated function name has no registered handler?

## Procedure

1. Trace the unknown-name branch and incompatible-kind branch separately.
2. Identify how each failure reaches the caller or model.
3. Construct a table of syntax, semantic, permission and process-exit failures.
4. Explain how a corrected argument could enable another loop iteration.

## Expected reasoning

Failure category determines recoverability and evidence; do not flatten every error into one success flag.

## Extension

Design a typed error taxonomy for a read-only financial-data tool.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
