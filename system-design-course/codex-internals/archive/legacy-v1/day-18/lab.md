# Day 18 lab — Durable history, replay and resume

## Prediction

Does resuming a thread restore a previously running shell process?

## Procedure

1. Inspect record_items, flush and the history reader.
2. Create an invented JSONL fixture with one malformed line.
3. Predict the baseline reader’s behavior from source before running any fixture.
4. List five state components absent from an ordinary transcript.

## Expected reasoning

Conversation continuation and process checkpoint/restore are different systems problems.

## Extension

Specify a stronger durable acknowledgement contract and identify the OS/filesystem assumptions it needs.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
