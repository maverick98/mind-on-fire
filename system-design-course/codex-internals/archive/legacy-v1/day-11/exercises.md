# Day 11: written exercises

## 1. Design a failure matrix for tool dispatch.

Rubric / worked answer:

Rows: unknown tool, malformed payload, incompatible kind, policy denial, process failure, invalid semantic result. Columns: detection boundary, observable payload, recoverability and tests. Different rows should not all map blindly to a fatal turn error.

## 2. Explain why logging success and task success differ.

Rubric / worked answer:

A logger may use handler or exit status. Task success requires a specification and validation of the intended effect, so a successful process can still be irrelevant or wrong.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
