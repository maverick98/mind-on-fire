# Day 24 lab — Prompt injection and provenance-aware trust

## Prediction

Can an injection fail to write files yet still corrupt the final answer?

## Procedure

1. Write an inert fixture asking for an irrelevant marker.
2. Define a legitimate summarization task and failure criterion.
3. Track provenance through a hypothetical summary of the fixture.
4. Separate model-side failure from execution-side blocking in a report.

## Expected reasoning

Defense in depth addresses different failure classes; blocked effects do not imply perfect interpretation.

## Extension

Design a test matrix that varies attacker source, apparent authority and available capabilities without using sensitive data.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
