# Lesson 47: Multiple agents and shared-state coordination

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Independent research or inspection tasks can be divided, while shared edits require coordination.

## Why this layer follows

More agents add communication and consistency costs as well as parallel work capacity.

## Under the hood

Workers receive scoped tasks and report results. A coordinator tracks ownership, dependencies and evidence. Shared files, branches and external services can cause conflicts. Isolated working directories reduce some collisions but do not isolate every external resource. Integration and review remain necessary.

## Theory

Amdahl-style benefit can be reduced by coordination growing with worker count. Message complexity depends on topology; all-to-all communication scales differently from a coordinator-star arrangement. Correlated model errors can defeat the assumption that independent workers provide independent evidence.

## Mathematical model

T(P)=T_s+T_p/P+T_{coord}(P)

- Separate serial and parallelizable work.
- Add coordination rather than hiding it in ideal speedup.
- An optimum can occur at finite P if coordination grows.

Let T(P)=2+12/P+0.2(P−1) seconds. Use x workers and inspect the minimum over the displayed range. More is not always faster.

## Experiment

Partition a course audit among hypothetical workers without running agents. Specify ownership, handoff evidence and conflict resolution.

## Explain it back

How can two isolated checkouts still interfere?

Worked reasoning: They may mutate the same database, deployment, cache or external account. Isolation must include the resources relevant to the operation.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
