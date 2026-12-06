# Day 18: written exercises

## 1. Define three distinct acknowledgement points in a persistence pipeline.

Rubric / worked answer:

Queue admission, writer processing/flush, and stable-storage durability. State the implementation and filesystem guarantees needed to connect them; do not infer fsync from a method name.

## 2. Explain how a saved tool result can become stale after resume.

Rubric / worked answer:

It describes an earlier environment. Files, permissions and external service data can change. The resumed context may need a fresh observation rather than reusing historical output as current truth.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
