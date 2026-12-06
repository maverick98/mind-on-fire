# Day 13: written exercises

## 1. Specify a patch contract that allows partial failure.

Rubric / worked answer:

Return a resulting state plus per-file status and error evidence; document which writes can precede failure. Do not model an error as if the original workspace were automatically restored.

## 2. Give separate tests for parse validity, atomicity and semantic correctness.

Rubric / worked answer:

Use malformed syntax; a late failure across multiple disposable files; and a behavior/compile assertion after a successful patch. One happy-path test cannot establish all three.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
