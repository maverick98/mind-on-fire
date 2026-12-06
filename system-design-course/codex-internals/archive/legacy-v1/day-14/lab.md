# Day 14 lab — Approval policy and execution authority

## Prediction

What should prompt-required mean when the configured mode forbids prompting?

## Procedure

1. Read the exact conflict branch in the policy source.
2. Build a decision table for allow, prompt and forbid.
3. Annotate which outputs affect sandbox selection.
4. Trace one returned requirement into execution without running a risky command.

## Expected reasoning

Policy modes and command decisions compose; disabling prompts is not a universal permission grant.

## Extension

Construct two commands with similar text but different executable/argument structure and discuss matching risks.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
