# Day 42 lab — Prefill, decode and KV-cache accounting

## Prediction

Are KV caches copies of the model parameters?

## Procedure

1. Run the cached-attention equivalence test.
2. Compute storage with the declared synthetic dimensions.
3. Change KV heads and batch size independently.
4. Explain why the toy test does not disclose GPT-6.1 cache layout.

## Expected reasoning

KV is request-dependent state; weight memory and KV memory have different scaling factors.

## Extension

Add rotary positions to the toy and show how an incorrect position offset breaks equivalence.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
