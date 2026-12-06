# Day 21 lab — Tests as evidence for behavioral contracts

## Prediction

Can a mocked sandbox launcher prove OS confinement?

## Procedure

1. Read the scenario structure, coverage assertion and run_scenario.
2. List all declared dimensions and omitted environment dimensions.
3. Design a regression that fails for an omitted denial branch.
4. Explain what an actual OS-level fixture would additionally establish.

## Expected reasoning

Tests support precisely scoped contracts; a test name does not expand its evidence.

## Extension

Propose a mutation that an implementation-mirroring test would miss.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
