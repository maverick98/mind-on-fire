# Day 23: written exercises

## 1. Derive Amdahl’s law and name three violated assumptions in real agent runs.

Rubric / worked answer:

Normalize serial+parallel runtime, divide parallel work by N, invert the total. Real runs add variable task durations, provider limits, queueing, coordination, dynamic dependencies and nonuniform resources.

## 2. Design a critical-path optimization experiment.

Rubric / worked answer:

Instrument a bounded workflow, identify the longest dependency chain, change one stage, and compare full completion distributions under controlled workloads. Verify semantic outcomes are unchanged.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
