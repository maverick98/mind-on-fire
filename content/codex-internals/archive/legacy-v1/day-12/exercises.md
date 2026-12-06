# Day 12: written exercises

## 1. List the reproducibility inputs for a subprocess experiment.

Rubric / worked answer:

Program/version, argv or shell contract, cwd, environment, stdin/terminal mode, platform, policy, timeout, output handling and relevant workspace state. Avoid recording secrets.

## 2. Give a process-tree cleanup failure scenario.

Rubric / worked answer:

A shell starts a child that survives the shell’s termination. Explain the platform-specific process-group/job mechanism required to enforce tree cleanup rather than assuming killing one PID suffices.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
