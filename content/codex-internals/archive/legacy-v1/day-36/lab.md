# Day 36 lab — Pretraining data pipelines, mixtures and scaling

## Prediction

Can duplicating every easy example improve a reported average without improving hard-task generalization?

## Procedure

1. Construct a two-source mixture with different losses.
2. Derive the fixed-compute stationary solution.
3. List exact and near-duplicate leakage paths.
4. Read the source disclosures and mark current-model unknowns.

## Expected reasoning

Data selection, evaluation distribution and compute allocation jointly determine the meaning of reported progress.

## Extension

Change the compute constraint to include a quadratic attention term and discuss where the simple ND model breaks.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
