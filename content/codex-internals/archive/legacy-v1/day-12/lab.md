# Day 12 lab — Subprocesses, PTYs and execution sessions

## Prediction

Can a tool call return while its subprocess is still running?

## Procedure

1. Inspect execution parameter and session-manager structures.
2. List effects of changing cwd, stdin and terminal mode for the same program.
3. Model a command that emits no output and exits successfully.
4. Design a harmless bounded process-lifetime experiment in a disposable directory.

## Expected reasoning

Different APIs expose different lifetimes; empty output is compatible with success and a session handle is not an exit status.

## Extension

Explain how output truncation can produce a false diagnosis even when the full process log is correct.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
