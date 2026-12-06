# Day 43 lab — GPU serving: rooflines, tiling, batching and paging

## Prediction

Does exact attention require materializing the entire score matrix in high-bandwidth memory?

## Procedure

1. Read the FlashAttention IO argument.
2. Compute the synthetic roofline at two intensities.
3. Distinguish model parallelism from request batching.
4. Explain why the PagedAttention paper does not identify OpenAI’s private implementation.

## Expected reasoning

Equivalent mathematics can have different memory schedules; serving claims need architecture and workload evidence.

## Extension

Add interconnect communication to the lower bound for a tensor-parallel example.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
