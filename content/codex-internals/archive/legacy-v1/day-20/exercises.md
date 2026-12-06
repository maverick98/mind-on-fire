# Day 20: written exercises

## 1. Design a retry-safe increment API.

Rubric / worked answer:

Use a server-enforced operation key bound atomically to one argument set and stored result, with documented retention and concurrency behavior. Reusing a key with different arguments must have defined handling.

## 2. Give an async cancellation invariant.

Rubric / worked answer:

For example, every acquired resource is either transferred to a live owner or released on each cancellation path. Explain how dropped futures, locks and child tasks satisfy or violate it.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
