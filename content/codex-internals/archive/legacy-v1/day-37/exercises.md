# Day 37: written exercises

## 1. Explain why Adam needs bias correction at early steps.

Rubric / worked answer:

With zero initial moments, an exponential moving average underweights a stationary mean by 1−β^t. Divide by that factor under the estimator assumptions; this does not remove all optimization bias or guarantee convergence.

## 2. Design a training checkpoint inventory.

Rubric / worked answer:

Include parameters, optimizer moments, scheduler/step, data iterator position and random/distributed state as required. Explain the intended reproducibility level and environment limits.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
