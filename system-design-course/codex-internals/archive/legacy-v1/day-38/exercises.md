# Day 38: written exercises

## 1. Derive the masked objective and explain its gradient scope.

Rubric / worked answer:

Sum only selected target-position losses, then use linearity of differentiation. Inputs can condition selected outputs, and shared parameters can receive gradients from those outputs even when a particular input position has no direct target term.

## 2. Design a safe demonstration for a read-only tool.

Rubric / worked answer:

Include explicit task context, a bounded valid call, an observation and an evidence-grounded answer. Separate trained representation from actual service authorization; use synthetic data.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
