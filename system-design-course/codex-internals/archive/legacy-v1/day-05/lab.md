# Day 5 lab — The agent loop as feedback under partial observation

## Prediction

How should a permission-denied observation differ from a file-not-found observation?

## Procedure

1. Write a hidden-state hypothesis table for file existence and readability.
2. Compute the worked posterior using the stated test likelihoods.
3. Trace the concrete sampling and routing functions without looking for a nonexistent belief-state field.
4. Draw a loop that terminates after a failed tool call with an honest explanation.

## Expected reasoning

Different observations support different conclusions. Runtime continuation need not require every tool to succeed.

## Extension

Compute how the posterior changes when the test’s false-positive rate rises from 0.1 to 0.3.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
