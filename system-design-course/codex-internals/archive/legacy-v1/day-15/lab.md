# Day 15 lab — OS isolation and Windows execution boundaries

## Prediction

Does setting a “network disabled” environment variable alone enforce network denial?

## Procedure

1. Read transform and distinguish metadata from wrappers and execution branches.
2. Read the Windows-specific capture dispatch.
3. List the downstream crate boundary that needs further investigation.
4. Design benign inside/outside filesystem probes without changing existing host policy.

## Expected reasoning

Restriction metadata is not enforcement. The actual platform code and OS determine resource access.

## Extension

Specify a containment test that includes descendant processes and inherited handles.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
