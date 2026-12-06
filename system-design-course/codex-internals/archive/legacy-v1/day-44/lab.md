# Day 44 lab — Quantization and speculative generation

## Prediction

Does accepting every draft token preserve an arbitrary target distribution?

## Procedure

1. Run the quantization bound and acceptance-ratio tests.
2. Construct draft/target distributions over three tokens.
3. Compute accepted mass and residual mass explicitly.
4. Identify missing steps before calling the toy a complete speculative decoder.

## Expected reasoning

Acceleration methods need explicit approximation or exactness claims; a partial toy cannot establish a complete serving guarantee.

## Extension

Implement the full one-step corrected sampler and compare empirical frequencies with the target.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
