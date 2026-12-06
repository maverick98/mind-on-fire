# Lesson 23: Shells, processes, PTYs and execution sessions

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A command can return output immediately or provide a session identifier for work still running.

## Why this layer follows

The command string, process lifetime, terminal session and reported output are related but distinct objects.

## Under the hood

A shell parses command text and starts processes. A PTY emulates terminal behavior for interactive programs. A runtime may retain a live session so later polls or input can reach it. Timeouts, cancellation and sandbox boundaries affect what is observed. An execution session ID is not an exit code or evidence of completion.

## Theory

Treat process state as created → running → exited, with output arriving asynchronously. A polling deadline may stop waiting without proving the underlying process stopped. Shell quoting is part of semantics: incorrectly escaped interpolation can execute unintended text. Prefer structured arguments or literal paths where supported.

## Mathematical model

T_{observed}=\min(T_{completion},T_{wait})

- This equation describes one waiting call, not total process lifetime.
- If the wait expires first, execution may remain live.
- A separate completion or termination observation is needed to establish the process outcome.

The toy process finishes after 8 seconds. Waiting x seconds yields min(8,x) seconds of observation; x<8 leaves completion unresolved.

## Experiment

Sketch an execution that outlives the initial wait and later exits with failure. Identify the evidence needed at each stage.

## Explain it back

Why is a missing final output line not enough to conclude a process is still running?

Worked reasoning: The observation channel may be incomplete or disconnected. Use the supported process/session state rather than inferring it from text absence.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
