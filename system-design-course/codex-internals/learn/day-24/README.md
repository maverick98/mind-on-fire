# Lesson 24: Patches, Git and state-changing operations

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A patch changes files; a diff shows changes for review. A conversation response alone is not a committed change.

## Why this layer follows

Mutation requires preconditions, conflict handling and evidence that the intended file state was reached.

## Under the hood

A patch is applied against existing content. Context lines and path constraints help detect mismatches. A filesystem write can fail after parsing succeeds. Git distinguishes working-tree edits, staged content and commits; worktrees can isolate working directories but do not automatically eliminate shared external resources. Review the final diff and relevant checks.

## Theory

A state transition should preserve declared invariants. A patch with a precondition is analogous to a Hoare triple: if the expected file version holds and application succeeds, the new state should satisfy a postcondition. Retrying a mutation after an uncertain outcome can apply it twice unless it is idempotent or state is checked.

## Mathematical model

\{file=old\land allowed(path)\}\;patch\;\{file=new\}

- Verify the target identity and expected old content.
- Apply a bounded transformation.
- Read or diff the resulting state; a successful parser does not guarantee a successful write.

If each independent edit succeeds with probability 0.95, all x edits succeed with probability 0.95ˣ. Independence is an explicit simplifying assumption.

## Experiment

Write a tiny patch specification with a precondition, postcondition and failure case. Explain working-tree versus committed state.

## Explain it back

Why is blindly retrying “append one line” unsafe after a lost acknowledgement?

Worked reasoning: The first append may already have completed. Repeating it can duplicate the line. Inspect state or use an idempotent operation.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
