# Day 4 lab — Threads, turns, requests and items

## Prediction

A turn runs read, patch and test tools. How many model requests are possible?

## Procedure

1. Draw one trace with one tool batch and another with three sequential tool rounds.
2. Assign thread, turn, request and item identifiers.
3. Mark acknowledgement separately from terminal completion.
4. Explain what a reconnecting client cannot infer from a partial stream.

## Expected reasoning

There is no universal one-to-one relationship between user turns and model calls; the exact loop determines counts.

## Extension

Specify valid prefixes of your event trace, including a disconnect before item completion.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
