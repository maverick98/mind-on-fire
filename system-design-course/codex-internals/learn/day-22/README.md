# Lesson 22: Routing and parallel tool use

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Several independent reads may run together, while an edit that depends on a read must wait.

## Why this layer follows

Parallelism can reduce waiting only when dependencies and tool capabilities permit it.

## Under the hood

The scheduler/router interprets available calls, checks whether operations are parallel-safe and gathers their results. A read that discovers a filename must precede a dependent read of that filename. Shared mutations can conflict even if the model generated both calls together. Tool ordering should reflect data dependencies rather than cosmetic display order.

## Theory

A work graph has total work W and critical-path span S. Even with P workers, time is at least max(W/P,S) under ideal assumptions. Real systems add launch costs, contention and result serialization. Amdahl’s law isolates the limit imposed by a serial fraction.

## Mathematical model

T_P\ge\max(W/P,S),\qquad Speedup(P)=\frac{1}{s+(1-s)/P}

- The work bound comes from dividing total work among workers.
- The span bound comes from unavoidable dependencies.
- The Amdahl example assumes fixed work, serial fraction s and no overhead.

With serial fraction 0.25, x ideal workers yield speedup 1/(0.25+0.75/x). At four workers the limit is about 2.286.

## Experiment

Compare serial and parallel schedules for three reads followed by a patch using all three results. Compute the critical path.

## Explain it back

Why might parallel execution make a tiny task slower?

Worked reasoning: Scheduling, contention and serialization can exceed the saved waiting time. Measure a declared workload rather than assuming more workers help.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
