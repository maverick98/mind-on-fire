# Day 14: written exercises

## 1. Construct a decision table separating policy decision, prompt availability and OS outcome.

Rubric / worked answer:

Include prompt unavailable→no approval path, allow with missing executable→execution failure, and approved action with unsuitable arguments→possible task failure. Do not collapse these into one boolean.

## 2. Explain why prefix-based authorization needs precise command interpretation.

Rubric / worked answer:

Wrappers, quoting and command composition can change the operation represented by similar text. Matching must follow the actual policy parser and executable semantics.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
