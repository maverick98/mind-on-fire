# Day 28 lab — A bounded Codex change and regression argument

## Prediction

Would a test that merely copies the new implementation detect the original defect?

## Procedure

1. Choose a real inspected behavior or the educational harness as a target.
2. Write the failing case before changing implementation.
3. Make a bounded local patch and run focused checks.
4. Write a review note with trigger, result, evidence and limits.

## Expected reasoning

A meaningful regression connects a reproducible failure to a specified result and does not merely echo source structure.

## Extension

Review your patch as a client maintainer concerned about backward compatibility.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
